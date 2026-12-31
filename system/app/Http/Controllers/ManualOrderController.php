<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Dispatch;
use App\Models\DispatchProof;
use App\Models\ManualOrder;
use App\Models\ManualOrderActivity;
use App\Models\ManualOrderItem;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\product_warehouse;
use App\Models\Setting;
use App\Models\User;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use App\utils\helpers;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use PDF;

class ManualOrderController extends BaseController
{
    protected $printablePermissions = [
        'view' => 'manual_orders_view',
        'create' => 'manual_orders_add',
        'update' => 'manual_orders_edit',
        'delete' => 'manual_orders_delete_draft',
        'confirm' => 'manual_orders_confirm',
        'view_all_warehouses' => 'manual_orders_view_all_warehouses',
        'dispatch' => 'manual_orders_dispatch',
        'update_dispatch' => 'manual_orders_update_dispatch',
        'mark_delivered' => 'manual_orders_mark_delivered',
        'cancel' => 'manual_orders_cancel',
        'manage_payment' => 'manual_orders_manage_payment',
        'print_order_slip' => 'manual_orders_print_order_slip',
        'print_packing_slip' => 'manual_orders_print_packing_slip',
        'print_dispatch_proof' => 'manual_orders_print_dispatch_proof',
        'download' => 'manual_orders_download',
        'upload_proof' => 'manual_orders_upload_proof',
        'delete_proof' => 'manual_orders_delete_proof',
    ];

    // -------------------- Bootstrap / lookups --------------------

    public function bootstrap(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ManualOrder::class);

        $user = $request->user('api');
        $warehouses = $this->allowedWarehouses($user);

        $permissions = [];
        foreach ($this->printablePermissions as $key => $name) {
            $permissions[$key] = $this->userHasPermission($user, $name);
        }

        return response()->json([
            'warehouses' => $warehouses,
            'default_warehouse' => $this->defaultWarehouseId($warehouses),
            'permissions' => $permissions,
        ]);
    }

    public function summary(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ManualOrder::class);

        $warehouseIds = $this->resolveWarehouseIds($request);
        $today = Carbon::today();

        $base = ManualOrder::where('deleted_at', null)->whereIn('warehouse_id', $warehouseIds);

        $ordersToday = (clone $base)->whereDate('order_date', $today)->count();
        $draft = (clone $base)->where('order_status', 'draft')->count();
        $readyToDispatch = (clone $base)->where('order_status', 'ready_to_dispatch')->count();
        $dispatchedToday = Dispatch::where('deleted_at', null)
            ->whereIn('manual_order_id', (clone $base)->pluck('id'))
            ->whereDate('dispatch_date', $today)
            ->count();
        $dispatched = (clone $base)->where('order_status', 'dispatched')->count();
        $delivered = (clone $base)->where('order_status', 'delivered')->count();
        $pendingDeliveries = (clone $base)->whereIn('order_status', ['dispatched'])->count();
        $pendingCod = (clone $base)
            ->where('payment_status', 'cod')
            ->whereIn('order_status', ['confirmed', 'ready_to_dispatch', 'dispatched'])
            ->sum('due_amount');

        return response()->json([
            'total_orders' => (clone $base)->count(),
            'draft_orders' => $draft,
            'ready_to_dispatch' => $readyToDispatch,
            'dispatched' => $dispatched,
            'delivered' => $delivered,
            'orders_today' => $ordersToday,
            'dispatched_today' => $dispatchedToday,
            'pending_deliveries' => $pendingDeliveries,
            'pending_cod_amount' => (float) $pendingCod,
        ]);
    }

    public function recent(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ManualOrder::class);

        $warehouseIds = $this->resolveWarehouseIds($request);
        $limit = min((int) $request->get('limit', 5), 20);

        $orders = ManualOrder::with('warehouse')
            ->where('deleted_at', null)
            ->whereIn('warehouse_id', $warehouseIds)
            ->orderByDesc('id')
            ->limit($limit)
            ->get();

        return response()->json([
            'orders' => $orders->map(function ($order) {
                return $this->formatOrderRow($order);
            }),
        ]);
    }

    // -------------------- List --------------------

    public function index(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ManualOrder::class);

        $warehouseIds = $this->resolveWarehouseIds($request);
        $perPage = (int) $request->get('limit', 10);
        $page = max((int) $request->get('page', 1), 1);
        $perPageResolved = $perPage === -1 ? null : max($perPage, 1);
        $offset = $perPageResolved ? ($page * $perPageResolved) - $perPageResolved : 0;
        $sortField = $this->safeSort($request->get('SortField', 'id'), ['id', 'order_number', 'order_date', 'grand_total', 'order_status', 'payment_status']);
        $sortType = strtolower($request->get('SortType', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = ManualOrder::with(['client', 'warehouse', 'creator', 'items', 'dispatches' => function ($q) {
            $q->orderByDesc('id');
        }])
            ->where('manual_orders.deleted_at', null)
            ->whereIn('warehouse_id', $warehouseIds);

        if ($request->filled('warehouse_id')) {
            $query->where('warehouse_id', $request->get('warehouse_id'));
        }

        if ($request->filled('client_id')) {
            $query->where('client_id', $request->get('client_id'));
        }

        if ($request->filled('order_status')) {
            $query->where('order_status', $request->get('order_status'));
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->get('payment_status'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('order_date', '>=', $request->get('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('order_date', '<=', $request->get('date_to'));
        }

        if ($request->filled('courier') || $request->filled('tracking_number')) {
            $query->whereHas('dispatches', function ($q) use ($request) {
                $q->where('deleted_at', null);
                if ($request->filled('courier')) {
                    $q->where('courier_name', 'LIKE', "%{$request->get('courier')}%");
                }
                if ($request->filled('tracking_number')) {
                    $q->where('tracking_number', 'LIKE', "%{$request->get('tracking_number')}%");
                }
            });
        }

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'LIKE', "%{$search}%")
                    ->orWhere('customer_name_snapshot', 'LIKE', "%{$search}%")
                    ->orWhere('customer_phone_snapshot', 'LIKE', "%{$search}%")
                    ->orWhereHas('items', function ($iq) use ($search) {
                        $iq->where('product_name_snapshot', 'LIKE', "%{$search}%");
                    })
                    ->orWhereHas('dispatches', function ($dq) use ($search) {
                        $dq->where('tracking_number', 'LIKE', "%{$search}%");
                    });
            });
        }

        $totalRows = $query->count();
        $orders = $query->orderBy($sortField, $sortType)
            ->when($perPageResolved, function ($q) use ($offset, $perPageResolved) {
                $q->offset($offset)->limit($perPageResolved);
            })
            ->get();

        return response()->json([
            'orders' => $orders->map(function ($order) {
                return $this->formatOrderRow($order);
            }),
            'totalRows' => $totalRows,
        ]);
    }

    // -------------------- Create --------------------

    public function create(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', ManualOrder::class);

        $warehouses = $this->allowedWarehouses($request->user('api'));

        return response()->json([
            'warehouses' => $warehouses,
            'default_warehouse' => $this->defaultWarehouseId($warehouses),
            'order_number_preview' => $this->peekNextOrderNumber(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', ManualOrder::class);

        $this->validateOrderPayload($request);

        $totals = $this->computeTotals($request->get('items', []), $request);
        if ((float) $request->get('paid_amount', 0) > $totals['grand_total']) {
            return response()->json(['success' => false, 'message' => 'Paid amount cannot exceed the grand total.'], 422);
        }

        $order = DB::transaction(function () use ($request, $totals) {
            $client = Client::where('deleted_at', null)->findOrFail($request->get('client_id'));
            $this->assertWarehouseAllowed($request->user('api'), $request->get('warehouse_id'));

            $order = ManualOrder::create([
                'order_number' => $this->nextOrderNumber(),
                'client_id' => $client->id,
                'warehouse_id' => $request->get('warehouse_id'),
                'order_date' => $request->get('order_date') ?: Carbon::now(),
                'order_status' => $request->get('order_status', 'draft'),
                'payment_status' => $request->get('payment_status', 'unpaid'),
                'payment_method' => $request->get('payment_method'),
                'subtotal' => $totals['subtotal'],
                'discount_type' => $request->get('discount_type'),
                'discount_value' => $request->get('discount_value', 0),
                'discount_amount' => $totals['discount_amount'],
                'shipping_charges' => $request->get('shipping_charges', 0),
                'tax_amount' => $totals['tax_amount'],
                'grand_total' => $totals['grand_total'],
                'paid_amount' => $request->get('paid_amount', 0),
                'due_amount' => $totals['grand_total'] - (float) $request->get('paid_amount', 0),
                'customer_name_snapshot' => $request->get('customer_name', $client->name),
                'customer_phone_snapshot' => $request->get('customer_phone', $client->phone),
                'customer_email_snapshot' => $request->get('customer_email', $client->email),
                'shipping_address' => $request->get('shipping_address', $client->adresse),
                'city' => $request->get('city', $client->city),
                'area' => $request->get('area'),
                'postal_code' => $request->get('postal_code'),
                'order_notes' => $request->get('order_notes'),
                'internal_notes' => $request->get('internal_notes'),
                'created_by' => auth()->id(),
            ]);

            $this->syncItems($order, $request->get('items', []));

            if ($order->stockAffected()) {
                $this->deductStockForOrder($order);
            }

            $this->logActivity($order, 'created', 'Order created as ' . $order->order_status . '.');

            return $order;
        }, 5);

        return response()->json([
            'success' => true,
            'id' => $order->id,
            'order_number' => $order->order_number,
        ]);
    }

    // -------------------- Show / Edit --------------------

    public function show(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'view', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        return response()->json([
            'order' => $this->formatOrderDetail($order),
        ]);
    }

    public function edit(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if (! in_array($order->order_status, ['draft', 'confirmed'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Only draft or confirmed orders can be edited.',
            ], 422);
        }

        $warehouses = $this->allowedWarehouses($request->user('api'));

        return response()->json([
            'order' => $this->formatOrderDetail($order),
            'warehouses' => $warehouses,
        ]);
    }

    public function update(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if (! in_array($order->order_status, ['draft', 'confirmed'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Only draft or confirmed orders can be edited.',
            ], 422);
        }

        $this->validateOrderPayload($request);

        $totals = $this->computeTotals($request->get('items', []), $request);
        if ((float) $request->get('paid_amount', $order->paid_amount) > $totals['grand_total']) {
            return response()->json(['success' => false, 'message' => 'Paid amount cannot exceed the grand total.'], 422);
        }

        DB::transaction(function () use ($request, $order, $totals) {
            $this->assertWarehouseAllowed($request->user('api'), $request->get('warehouse_id'));

            $wasStockAffected = $order->stockAffected();
            if ($wasStockAffected) {
                $this->restoreStockForOrder($order);
            }

            $client = Client::where('deleted_at', null)->findOrFail($request->get('client_id'));
            $newStatus = $request->get('order_status', $order->order_status);

            $order->update([
                'client_id' => $client->id,
                'warehouse_id' => $request->get('warehouse_id'),
                'order_date' => $request->get('order_date', $order->order_date),
                'order_status' => $newStatus,
                'payment_status' => $request->get('payment_status', $order->payment_status),
                'payment_method' => $request->get('payment_method', $order->payment_method),
                'subtotal' => $totals['subtotal'],
                'discount_type' => $request->get('discount_type'),
                'discount_value' => $request->get('discount_value', 0),
                'discount_amount' => $totals['discount_amount'],
                'shipping_charges' => $request->get('shipping_charges', 0),
                'tax_amount' => $totals['tax_amount'],
                'grand_total' => $totals['grand_total'],
                'paid_amount' => $request->get('paid_amount', $order->paid_amount),
                'due_amount' => $totals['grand_total'] - (float) $request->get('paid_amount', $order->paid_amount),
                'customer_name_snapshot' => $request->get('customer_name', $client->name),
                'customer_phone_snapshot' => $request->get('customer_phone', $client->phone),
                'customer_email_snapshot' => $request->get('customer_email', $client->email),
                'shipping_address' => $request->get('shipping_address', $client->adresse),
                'city' => $request->get('city'),
                'area' => $request->get('area'),
                'postal_code' => $request->get('postal_code'),
                'order_notes' => $request->get('order_notes'),
                'internal_notes' => $request->get('internal_notes'),
                'updated_by' => auth()->id(),
            ]);

            $order->items()->delete();
            $this->syncItems($order, $request->get('items', []));

            $order->refresh();
            if ($order->stockAffected()) {
                $this->deductStockForOrder($order);
            }

            $this->logActivity($order, 'updated', 'Order details updated.');
        }, 5);

        return response()->json(['success' => true]);
    }

    public function destroy(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'delete', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if ($order->order_status !== 'draft') {
            return response()->json([
                'success' => false,
                'message' => 'Only draft orders can be deleted.',
            ], 422);
        }

        $order->update(['deleted_at' => Carbon::now()]);
        $this->logActivity($order, 'deleted', 'Draft order deleted.');

        return response()->json(['success' => true]);
    }

    public function duplicate(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'create', ManualOrder::class);

        $source = $this->findAllowedOrder($id, $request);

        $order = DB::transaction(function () use ($source) {
            $order = ManualOrder::create([
                'order_number' => $this->nextOrderNumber(),
                'client_id' => $source->client_id,
                'warehouse_id' => $source->warehouse_id,
                'order_date' => Carbon::now(),
                'order_status' => 'draft',
                'payment_status' => 'unpaid',
                'payment_method' => null,
                'subtotal' => $source->subtotal,
                'discount_type' => $source->discount_type,
                'discount_value' => $source->discount_value,
                'discount_amount' => $source->discount_amount,
                'shipping_charges' => $source->shipping_charges,
                'tax_amount' => $source->tax_amount,
                'grand_total' => $source->grand_total,
                'paid_amount' => 0,
                'due_amount' => $source->grand_total,
                'customer_name_snapshot' => $source->customer_name_snapshot,
                'customer_phone_snapshot' => $source->customer_phone_snapshot,
                'customer_email_snapshot' => $source->customer_email_snapshot,
                'shipping_address' => $source->shipping_address,
                'city' => $source->city,
                'area' => $source->area,
                'postal_code' => $source->postal_code,
                'order_notes' => $source->order_notes,
                'internal_notes' => null,
                'created_by' => auth()->id(),
            ]);

            foreach ($source->items as $item) {
                ManualOrderItem::create([
                    'manual_order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_variant_id' => $item->product_variant_id,
                    'product_name_snapshot' => $item->product_name_snapshot,
                    'product_code_snapshot' => $item->product_code_snapshot,
                    'sku_snapshot' => $item->sku_snapshot,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'discount_amount' => $item->discount_amount,
                    'tax_amount' => $item->tax_amount,
                    'line_total' => $item->line_total,
                ]);
            }

            $this->logActivity($order, 'created', 'Duplicated from order ' . $source->order_number . '.');

            return $order;
        }, 5);

        return response()->json(['success' => true, 'id' => $order->id, 'order_number' => $order->order_number]);
    }

    // -------------------- Status transitions --------------------

    public function confirm(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'confirm', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if ($order->order_status !== 'draft') {
            return response()->json(['success' => false, 'message' => 'Only draft orders can be confirmed.'], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update(['order_status' => 'confirmed', 'updated_by' => auth()->id()]);
            $this->deductStockForOrder($order);
            $this->logActivity($order, 'confirmed', 'Order confirmed and stock deducted.');
        }, 5);

        return response()->json(['success' => true]);
    }

    public function markReady(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if ($order->order_status !== 'confirmed') {
            return response()->json(['success' => false, 'message' => 'Only confirmed orders can be marked ready to dispatch.'], 422);
        }

        $order->update(['order_status' => 'ready_to_dispatch', 'updated_by' => auth()->id()]);
        $this->logActivity($order, 'ready', 'Order marked ready to dispatch.');

        return response()->json(['success' => true]);
    }

    public function markDelivered(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'markDelivered', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if ($order->order_status !== 'dispatched') {
            return response()->json(['success' => false, 'message' => 'Only dispatched orders can be marked delivered.'], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update(['order_status' => 'delivered', 'updated_by' => auth()->id()]);
            $order->dispatches()->where('deleted_at', null)->latest('id')->first()
                ?->update(['dispatch_status' => 'delivered']);
            if ($order->payment_status === 'cod') {
                $order->update(['payment_status' => 'paid', 'paid_amount' => $order->grand_total, 'due_amount' => 0]);
            }
            $this->logActivity($order, 'delivered', 'Order marked as delivered.');
        }, 5);

        return response()->json(['success' => true]);
    }

    public function cancel(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'cancel', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if (in_array($order->order_status, ['cancelled', 'delivered', 'returned'], true)) {
            return response()->json(['success' => false, 'message' => 'This order can no longer be cancelled.'], 422);
        }

        DB::transaction(function () use ($order, $request) {
            if ($order->stockAffected()) {
                $this->restoreStockForOrder($order);
            }
            $order->update(['order_status' => 'cancelled', 'updated_by' => auth()->id()]);
            $this->logActivity($order, 'cancelled', $request->get('reason', 'Order cancelled, stock restored if applicable.'));
        }, 5);

        return response()->json(['success' => true]);
    }

    public function markReturned(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'cancel', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        if (! in_array($order->order_status, ['dispatched', 'delivered'], true)) {
            return response()->json(['success' => false, 'message' => 'Only dispatched or delivered orders can be returned.'], 422);
        }

        DB::transaction(function () use ($order, $request) {
            $this->restoreStockForOrder($order);
            $order->update(['order_status' => 'returned', 'updated_by' => auth()->id()]);
            $this->logActivity($order, 'returned', $request->get('reason', 'Order returned, stock restored.'));
        }, 5);

        return response()->json(['success' => true]);
    }

    public function updatePayment(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'managePayment', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        $this->validate($request, [
            'paid_amount' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string|max:64',
        ]);

        $paid = (float) $request->get('paid_amount');
        if ($paid > $order->grand_total) {
            return response()->json(['success' => false, 'message' => 'Paid amount cannot exceed the grand total.'], 422);
        }

        $status = $paid <= 0 ? 'unpaid' : ($paid >= $order->grand_total ? 'paid' : 'partial');
        if ($order->payment_status === 'cod' && $paid < $order->grand_total) {
            $status = 'cod';
        }

        $order->update([
            'paid_amount' => $paid,
            'due_amount' => $order->grand_total - $paid,
            'payment_status' => $status,
            'payment_method' => $request->get('payment_method', $order->payment_method),
            'updated_by' => auth()->id(),
        ]);

        $this->logActivity($order, 'payment_updated', 'Payment updated: paid ' . number_format($paid, 2) . '.');

        return response()->json(['success' => true]);
    }

    // -------------------- Print / PDF --------------------

    public function printBootstrap(Request $request)
    {
        $helpers = new helpers();
        $settings = Setting::where('deleted_at', null)->first();

        return response()->json([
            'settings' => $settings,
            'symbol' => $helpers->Get_Currency_Code(),
        ]);
    }

    public function orderSlipPdf(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'download', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);
        $settings = Setting::where('deleted_at', null)->first();
        $symbol = (new helpers())->Get_Currency_Code();

        $html = view('pdf.manual_order_slip', [
            'symbol' => $symbol,
            'setting' => $settings,
            'order' => $this->formatOrderDetail($order),
            'generated_by' => trim(auth()->user()->firstname . ' ' . auth()->user()->lastname),
            'generated_at' => Carbon::now()->format('Y-m-d H:i'),
        ])->render();

        return PDF::loadHTML($html)->download('Order-' . $order->order_number . '.pdf');
    }

    public function packingSlipPdf(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'printPackingSlip', ManualOrder::class);

        $order = $this->findAllowedOrder($id, $request);

        $html = view('pdf.manual_order_packing_slip', [
            'setting' => Setting::where('deleted_at', null)->first(),
            'order' => $this->formatOrderDetail($order),
            'generated_at' => Carbon::now()->format('Y-m-d H:i'),
        ])->render();

        return PDF::loadHTML($html)->download('Packing-Slip-' . $order->order_number . '.pdf');
    }

    public function dispatchProofPdf(Request $request, $dispatchId)
    {
        $this->authorizeForUser($request->user('api'), 'printDispatchProof', ManualOrder::class);

        $dispatch = Dispatch::with(['order.items', 'proofs'])->where('deleted_at', null)->findOrFail($dispatchId);
        $order = $this->findAllowedOrder($dispatch->manual_order_id, $request);

        $html = view('pdf.manual_order_dispatch_proof', [
            'setting' => Setting::where('deleted_at', null)->first(),
            'order' => $this->formatOrderDetail($order),
            'dispatch' => [
                'dispatch_number' => $dispatch->dispatch_number,
                'courier_name' => $dispatch->courier_name,
                'courier_service' => $dispatch->courier_service,
                'tracking_number' => $dispatch->tracking_number,
                'dispatch_date' => $dispatch->dispatch_date,
                'expected_delivery_date' => $dispatch->expected_delivery_date,
                'parcel_count' => $dispatch->parcel_count,
                'package_weight' => $dispatch->package_weight,
                'cod_amount' => $dispatch->cod_amount,
                'receiver_name' => $dispatch->receiver_name,
                'receiver_phone' => $dispatch->receiver_phone,
                'dispatch_notes' => $dispatch->dispatch_notes,
            ],
            'dispatched_by' => trim(auth()->user()->firstname . ' ' . auth()->user()->lastname),
            'generated_at' => Carbon::now()->format('Y-m-d H:i'),
        ])->render();

        return PDF::loadHTML($html)->download('Dispatch-Proof-' . $dispatch->dispatch_number . '.pdf');
    }

    // -------------------- Helpers --------------------

    protected function validateOrderPayload(Request $request)
    {
        $this->validate($request, [
            'client_id' => 'required|integer|exists:clients,id',
            'warehouse_id' => 'required|integer|exists:warehouses,id',
            'order_status' => ['nullable', Rule::in(ManualOrder::STATUSES)],
            'payment_status' => ['nullable', Rule::in(ManualOrder::PAYMENT_STATUSES)],
            'shipping_address' => 'required|string|max:2000',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount_amount' => 'nullable|numeric|min:0',
            'items.*.tax_amount' => 'nullable|numeric|min:0',
            'discount_type' => ['nullable', Rule::in(['percent', 'fixed'])],
            'discount_value' => 'nullable|numeric|min:0',
            'shipping_charges' => 'nullable|numeric|min:0',
            'paid_amount' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|string|max:64',
            'customer_email' => 'nullable|email|max:191',
        ]);
    }

    protected function computeTotals(array $items, Request $request)
    {
        $subtotal = 0;
        $taxAmount = 0;
        $itemDiscountTotal = 0;

        foreach ($items as $item) {
            $lineGross = (float) $item['quantity'] * (float) $item['unit_price'];
            $lineDiscount = (float) ($item['discount_amount'] ?? 0);
            $lineTax = (float) ($item['tax_amount'] ?? 0);
            $subtotal += $lineGross;
            $itemDiscountTotal += $lineDiscount;
            $taxAmount += $lineTax;
        }

        $discountType = $request->get('discount_type');
        $discountValue = (float) $request->get('discount_value', 0);
        $orderDiscount = 0;
        if ($discountType === 'percent') {
            $orderDiscount = $subtotal * ($discountValue / 100);
        } elseif ($discountType === 'fixed') {
            $orderDiscount = $discountValue;
        }

        $discountAmount = round($itemDiscountTotal + $orderDiscount, 2);
        $shipping = (float) $request->get('shipping_charges', 0);
        $grandTotal = round($subtotal - $discountAmount + $taxAmount + $shipping, 2);

        return [
            'subtotal' => round($subtotal, 2),
            'discount_amount' => $discountAmount,
            'tax_amount' => round($taxAmount, 2),
            'grand_total' => max($grandTotal, 0),
        ];
    }

    protected function syncItems(ManualOrder $order, array $items)
    {
        $rows = [];
        foreach ($items as $item) {
            $product = Product::find($item['product_id']);
            $variant = ! empty($item['product_variant_id']) ? ProductVariant::find($item['product_variant_id']) : null;

            $rows[] = [
                'manual_order_id' => $order->id,
                'product_id' => $item['product_id'],
                'product_variant_id' => $item['product_variant_id'] ?? null,
                'product_name_snapshot' => $variant ? '[' . $variant->name . '] ' . ($product ? $product->name : '') : ($product ? $product->name : ($item['product_name'] ?? '')),
                'product_code_snapshot' => $variant ? $variant->code : ($product ? $product->code : null),
                'sku_snapshot' => $item['sku'] ?? ($product ? $product->code : null),
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'discount_amount' => $item['discount_amount'] ?? 0,
                'tax_amount' => $item['tax_amount'] ?? 0,
                'line_total' => ($item['quantity'] * $item['unit_price']) - ($item['discount_amount'] ?? 0) + ($item['tax_amount'] ?? 0),
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];
        }

        if (! empty($rows)) {
            ManualOrderItem::insert($rows);
        }
    }

    protected function deductStockForOrder(ManualOrder $order)
    {
        foreach ($order->items()->get() as $item) {
            $this->applyStockDelta($order->warehouse_id, $item->product_id, $item->product_variant_id, -1 * $item->quantity);
        }
    }

    protected function restoreStockForOrder(ManualOrder $order)
    {
        foreach ($order->items()->get() as $item) {
            $this->applyStockDelta($order->warehouse_id, $item->product_id, $item->product_variant_id, $item->quantity);
        }
    }

    protected function applyStockDelta($warehouseId, $productId, $variantId, $delta)
    {
        $query = product_warehouse::where('deleted_at', null)
            ->where('warehouse_id', $warehouseId)
            ->where('product_id', $productId);

        $query = $variantId
            ? $query->where('product_variant_id', $variantId)
            : $query->whereNull('product_variant_id');

        $pw = $query->lockForUpdate()->first();

        if ($pw) {
            $pw->qte = $pw->qte + $delta;
            $pw->save();
        }
    }

    protected function nextOrderNumber()
    {
        $last = ManualOrder::withoutGlobalScopes()->orderByDesc('id')->lockForUpdate()->first();
        if ($last && preg_match('/_(\d+)$/', $last->order_number, $m)) {
            return 'MO_' . ((int) $m[1] + 1);
        }
        return 'MO_1111';
    }

    protected function peekNextOrderNumber()
    {
        $last = ManualOrder::withoutGlobalScopes()->orderByDesc('id')->first();
        if ($last && preg_match('/_(\d+)$/', $last->order_number, $m)) {
            return 'MO_' . ((int) $m[1] + 1);
        }
        return 'MO_1111';
    }

    protected function logActivity(ManualOrder $order, $action, $description = null)
    {
        ManualOrderActivity::create([
            'manual_order_id' => $order->id,
            'action' => $action,
            'description' => $description,
            'causer_id' => auth()->id(),
        ]);
    }

    protected function allowedWarehouses($user)
    {
        if ($user->is_all_warehouses || $this->userHasPermission($user, 'manual_orders_view_all_warehouses')) {
            return Warehouse::where('deleted_at', null)->get(['id', 'name']);
        }

        $warehouseIds = UserWarehouse::where('user_id', $user->id)->pluck('warehouse_id')->toArray();

        return Warehouse::where('deleted_at', null)->whereIn('id', $warehouseIds)->get(['id', 'name']);
    }

    protected function resolveWarehouseIds(Request $request)
    {
        $warehouses = $this->allowedWarehouses($request->user('api'));
        $allowedIds = $warehouses->pluck('id')->map(fn ($id) => (int) $id)->toArray();

        if ($request->filled('warehouse_id')) {
            $requested = (int) $request->get('warehouse_id');
            return in_array($requested, $allowedIds, true) ? [$requested] : [0];
        }

        return count($allowedIds) ? $allowedIds : [0];
    }

    protected function assertWarehouseAllowed($user, $warehouseId)
    {
        $allowedIds = $this->allowedWarehouses($user)->pluck('id')->map(fn ($id) => (int) $id)->toArray();
        if (! in_array((int) $warehouseId, $allowedIds, true)) {
            abort(403, 'You are not allowed to create orders for this warehouse.');
        }
    }

    protected function defaultWarehouseId($warehouses)
    {
        $allowedIds = $warehouses->pluck('id')->map(fn ($id) => (int) $id)->toArray();
        $settings = Setting::where('deleted_at', null)->first();
        if ($settings && $settings->warehouse_id && in_array((int) $settings->warehouse_id, $allowedIds, true)) {
            return (int) $settings->warehouse_id;
        }
        return count($allowedIds) ? $allowedIds[0] : '';
    }

    protected function findAllowedOrder($id, Request $request)
    {
        $order = ManualOrder::with(['client', 'warehouse', 'creator', 'updater', 'items.product', 'dispatches.proofs', 'activities.causer'])
            ->where('deleted_at', null)
            ->findOrFail($id);

        $allowedIds = $this->allowedWarehouses($request->user('api'))->pluck('id')->map(fn ($id) => (int) $id)->toArray();
        if (! in_array((int) $order->warehouse_id, $allowedIds, true)) {
            abort(403, 'You are not allowed to access this order.');
        }

        return $order;
    }

    protected function userHasPermission($user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();
        return $permission && $user->hasRole($permission->roles);
    }

    protected function safeSort($sort, array $allowed)
    {
        return in_array($sort, $allowed, true) ? $sort : 'id';
    }

    protected function formatOrderRow(ManualOrder $order)
    {
        $latestDispatch = $order->dispatches->first();

        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'order_date' => $order->order_date,
            'customer_name' => $order->customer_name_snapshot,
            'customer_phone' => $order->customer_phone_snapshot,
            'client_id' => $order->client_id,
            'warehouse_id' => $order->warehouse_id,
            'warehouse_name' => $order->warehouse ? $order->warehouse->name : '',
            'items_count' => $order->items ? $order->items->count() : 0,
            'grand_total' => (float) $order->grand_total,
            'paid_amount' => (float) $order->paid_amount,
            'due_amount' => (float) $order->due_amount,
            'payment_status' => $order->payment_status,
            'order_status' => $order->order_status,
            'dispatch_status' => $latestDispatch ? $latestDispatch->dispatch_status : null,
            'tracking_number' => $latestDispatch ? $latestDispatch->tracking_number : null,
            'created_by' => $order->creator ? trim($order->creator->firstname . ' ' . $order->creator->lastname) : '',
            'created_at' => $order->created_at,
        ];
    }

    protected function formatOrderDetail(ManualOrder $order)
    {
        $row = $this->formatOrderRow($order);

        $row['client_email'] = $order->customer_email_snapshot;
        $row['shipping_address'] = $order->shipping_address;
        $row['city'] = $order->city;
        $row['area'] = $order->area;
        $row['postal_code'] = $order->postal_code;
        $row['order_notes'] = $order->order_notes;
        $row['internal_notes'] = $order->internal_notes;
        $row['subtotal'] = (float) $order->subtotal;
        $row['discount_type'] = $order->discount_type;
        $row['discount_value'] = (float) $order->discount_value;
        $row['discount_amount'] = (float) $order->discount_amount;
        $row['shipping_charges'] = (float) $order->shipping_charges;
        $row['tax_amount'] = (float) $order->tax_amount;
        $row['payment_method'] = $order->payment_method;
        $row['updated_by'] = $order->updater ? trim($order->updater->firstname . ' ' . $order->updater->lastname) : '';
        $row['updated_at'] = $order->updated_at;

        $row['items'] = $order->items->map(function ($item) {
            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_variant_id' => $item->product_variant_id,
                'name' => $item->product_name_snapshot,
                'code' => $item->product_code_snapshot,
                'sku' => $item->sku_snapshot,
                'quantity' => (float) $item->quantity,
                'unit_price' => (float) $item->unit_price,
                'discount_amount' => (float) $item->discount_amount,
                'tax_amount' => (float) $item->tax_amount,
                'line_total' => (float) $item->line_total,
                'image' => $item->product ? explode(',', $item->product->image)[0] : null,
            ];
        });

        $row['dispatches'] = $order->dispatches->map(function ($dispatch) {
            return [
                'id' => $dispatch->id,
                'dispatch_number' => $dispatch->dispatch_number,
                'courier_name' => $dispatch->courier_name,
                'courier_service' => $dispatch->courier_service,
                'tracking_number' => $dispatch->tracking_number,
                'dispatch_date' => $dispatch->dispatch_date,
                'expected_delivery_date' => $dispatch->expected_delivery_date,
                'parcel_count' => $dispatch->parcel_count,
                'package_weight' => $dispatch->package_weight,
                'shipping_charges' => (float) $dispatch->shipping_charges,
                'cod_amount' => (float) $dispatch->cod_amount,
                'dispatch_status' => $dispatch->dispatch_status,
                'receiver_name' => $dispatch->receiver_name,
                'receiver_phone' => $dispatch->receiver_phone,
                'dispatch_notes' => $dispatch->dispatch_notes,
                'proofs' => $dispatch->proofs->map(function ($proof) {
                    return [
                        'id' => $proof->id,
                        'proof_type' => $proof->proof_type,
                        'proof_file' => $proof->proof_file,
                        'proof_notes' => $proof->proof_notes,
                        'received_by' => $proof->received_by,
                        'received_at' => $proof->received_at,
                        'created_at' => $proof->created_at,
                    ];
                }),
            ];
        });

        $row['activities'] = $order->activities->map(function ($activity) {
            return [
                'id' => $activity->id,
                'action' => $activity->action,
                'description' => $activity->description,
                'causer' => $activity->causer ? trim($activity->causer->firstname . ' ' . $activity->causer->lastname) : 'System',
                'created_at' => $activity->created_at,
            ];
        });

        return $row;
    }
}
