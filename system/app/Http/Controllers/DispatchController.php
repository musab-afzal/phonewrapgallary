<?php

namespace App\Http\Controllers;

use App\Models\Dispatch;
use App\Models\DispatchProof;
use App\Models\ManualOrder;
use App\Models\ManualOrderActivity;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DispatchController extends BaseController
{
    public function store(Request $request, $orderId)
    {
        $this->authorizeForUser($request->user('api'), 'dispatch', ManualOrder::class);

        $order = ManualOrder::where('deleted_at', null)->findOrFail($orderId);

        if (! in_array($order->order_status, ['confirmed', 'ready_to_dispatch'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Only confirmed or ready-to-dispatch orders can be dispatched.',
            ], 422);
        }

        if ($order->dispatches()->where('deleted_at', null)->whereNotIn('dispatch_status', ['failed', 'returned'])->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'This order already has an active dispatch.',
            ], 409);
        }

        $this->validate($request, [
            'courier_name' => 'nullable|string|max:191',
            'courier_service' => 'nullable|string|max:191',
            'tracking_number' => 'nullable|string|max:191',
            'dispatch_date' => 'nullable|date',
            'expected_delivery_date' => 'nullable|date',
            'parcel_count' => 'nullable|integer|min:1',
            'package_weight' => 'nullable|numeric|min:0',
            'shipping_charges' => 'nullable|numeric|min:0',
            'cod_amount' => 'nullable|numeric|min:0',
            'receiver_name' => 'nullable|string|max:191',
            'receiver_phone' => 'nullable|string|max:64',
            'dispatch_notes' => 'nullable|string|max:2000',
        ]);

        $dispatch = DB::transaction(function () use ($request, $order) {
            $dispatch = Dispatch::create([
                'manual_order_id' => $order->id,
                'dispatch_number' => $this->nextDispatchNumber(),
                'courier_name' => $request->get('courier_name'),
                'courier_service' => $request->get('courier_service'),
                'tracking_number' => $request->get('tracking_number'),
                'dispatch_date' => $request->get('dispatch_date') ?: Carbon::now(),
                'expected_delivery_date' => $request->get('expected_delivery_date'),
                'parcel_count' => $request->get('parcel_count', 1),
                'package_weight' => $request->get('package_weight'),
                'shipping_charges' => $request->get('shipping_charges', 0),
                'cod_amount' => $request->get('cod_amount', 0),
                'dispatch_status' => 'handed_to_courier',
                'receiver_name' => $request->get('receiver_name'),
                'receiver_phone' => $request->get('receiver_phone'),
                'dispatch_notes' => $request->get('dispatch_notes'),
                'dispatched_by' => auth()->id(),
            ]);

            $order->update(['order_status' => 'dispatched', 'updated_by' => auth()->id()]);

            ManualOrderActivity::create([
                'manual_order_id' => $order->id,
                'action' => 'dispatched',
                'description' => 'Dispatch ' . $dispatch->dispatch_number . ' created' . ($request->filled('tracking_number') ? ' (tracking: ' . $request->get('tracking_number') . ')' : '') . '.',
                'causer_id' => auth()->id(),
            ]);

            return $dispatch;
        }, 5);

        return response()->json([
            'success' => true,
            'id' => $dispatch->id,
            'dispatch_number' => $dispatch->dispatch_number,
        ]);
    }

    public function update(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'updateDispatch', ManualOrder::class);

        $dispatch = Dispatch::with('order')->where('deleted_at', null)->findOrFail($id);

        $this->validate($request, [
            'courier_name' => 'nullable|string|max:191',
            'courier_service' => 'nullable|string|max:191',
            'tracking_number' => 'nullable|string|max:191',
            'expected_delivery_date' => 'nullable|date',
            'parcel_count' => 'nullable|integer|min:1',
            'package_weight' => 'nullable|numeric|min:0',
            'shipping_charges' => 'nullable|numeric|min:0',
            'cod_amount' => 'nullable|numeric|min:0',
            'dispatch_status' => ['nullable', Rule::in(Dispatch::STATUSES)],
            'receiver_name' => 'nullable|string|max:191',
            'receiver_phone' => 'nullable|string|max:64',
            'dispatch_notes' => 'nullable|string|max:2000',
        ]);

        DB::transaction(function () use ($request, $dispatch) {
            $dispatch->update($request->only([
                'courier_name', 'courier_service', 'tracking_number', 'expected_delivery_date',
                'parcel_count', 'package_weight', 'shipping_charges', 'cod_amount',
                'dispatch_status', 'receiver_name', 'receiver_phone', 'dispatch_notes',
            ]));

            $order = $dispatch->order;
            if ($dispatch->dispatch_status === 'delivered' && $order->order_status !== 'delivered') {
                $order->update(['order_status' => 'delivered', 'updated_by' => auth()->id()]);
                if ($order->payment_status === 'cod') {
                    $order->update(['payment_status' => 'paid', 'paid_amount' => $order->grand_total, 'due_amount' => 0]);
                }
            }

            ManualOrderActivity::create([
                'manual_order_id' => $order->id,
                'action' => 'tracking_updated',
                'description' => 'Dispatch ' . $dispatch->dispatch_number . ' updated (status: ' . $dispatch->dispatch_status . ').',
                'causer_id' => auth()->id(),
            ]);
        }, 5);

        return response()->json(['success' => true]);
    }

    public function storeProof(Request $request, $dispatchId)
    {
        $this->authorizeForUser($request->user('api'), 'uploadProof', ManualOrder::class);

        $dispatch = Dispatch::with('order')->where('deleted_at', null)->findOrFail($dispatchId);

        $this->validate($request, [
            'proof_type' => ['required', Rule::in(DispatchProof::PROOF_TYPES)],
            'proof_notes' => 'nullable|string|max:2000',
            'received_by' => 'nullable|string|max:191',
            'received_at' => 'nullable|date',
            'proof_file' => 'required_without:proof_file_base64|file|mimes:jpg,jpeg,png,pdf|max:5120',
            'proof_file_base64' => 'required_without:proof_file|string',
        ]);

        $path = $this->storeProofFile($request);

        $proof = DispatchProof::create([
            'dispatch_id' => $dispatch->id,
            'proof_type' => $request->get('proof_type'),
            'proof_file' => $path,
            'proof_notes' => $request->get('proof_notes'),
            'received_by' => $request->get('received_by'),
            'received_at' => $request->get('received_at'),
            'uploaded_by' => auth()->id(),
        ]);

        ManualOrderActivity::create([
            'manual_order_id' => $dispatch->manual_order_id,
            'action' => 'proof_uploaded',
            'description' => 'Uploaded ' . str_replace('_', ' ', $request->get('proof_type')) . ' for dispatch ' . $dispatch->dispatch_number . '.',
            'causer_id' => auth()->id(),
        ]);

        return response()->json(['success' => true, 'proof' => [
            'id' => $proof->id,
            'proof_type' => $proof->proof_type,
            'proof_file' => $proof->proof_file,
            'proof_notes' => $proof->proof_notes,
        ]]);
    }

    public function destroyProof(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'deleteProof', ManualOrder::class);

        $proof = DispatchProof::with('dispatch')->where('deleted_at', null)->findOrFail($id);
        $manualOrderId = $proof->dispatch->manual_order_id;
        $proof->update(['deleted_at' => Carbon::now()]);

        ManualOrderActivity::create([
            'manual_order_id' => $manualOrderId,
            'action' => 'proof_deleted',
            'description' => 'A dispatch proof attachment was deleted.',
            'causer_id' => auth()->id(),
        ]);

        return response()->json(['success' => true]);
    }

    protected function storeProofFile(Request $request)
    {
        $directory = public_path('images/dispatch_proofs');
        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        if ($request->hasFile('proof_file')) {
            $file = $request->file('proof_file');
            // Extension from the file's real contents, not the client-supplied name.
            $extension = strtolower((string) $file->guessExtension());
            if (! in_array($extension, ['jpg', 'jpeg', 'png', 'pdf'], true)) {
                abort(422, 'Unsupported proof file type.');
            }
            $filename = time() . '-' . uniqid() . '.' . $extension;
            $file->move($directory, $filename);
            return '/images/dispatch_proofs/' . $filename;
        }

        // Base64 fallback (e.g. camera capture from a touch device)
        $data = $request->get('proof_file_base64');
        if (preg_match('/^data:image\/(png|jpe?g);base64,/', $data, $m)) {
            $extension = $m[1] === 'jpg' ? 'jpeg' : $m[1];
            $decoded = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $data));
            $filename = time() . '-' . uniqid() . '.' . $extension;
            file_put_contents($directory . DIRECTORY_SEPARATOR . $filename, $decoded);
            return '/images/dispatch_proofs/' . $filename;
        }

        abort(422, 'Unsupported proof file format.');
    }

    protected function nextDispatchNumber()
    {
        $last = Dispatch::withoutGlobalScopes()->orderByDesc('id')->lockForUpdate()->first();
        if ($last && preg_match('/_(\d+)$/', $last->dispatch_number, $m)) {
            return 'DSP_' . ((int) $m[1] + 1);
        }
        return 'DSP_1111';
    }
}
