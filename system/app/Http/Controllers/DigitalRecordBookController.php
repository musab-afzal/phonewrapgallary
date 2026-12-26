<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\RecordBookCustomer;
use App\Models\RecordBookEntry;
use App\Models\Setting;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use Carbon\Carbon;
use DB;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DigitalRecordBookController extends BaseController
{
    protected $entryTypes = ['you_get', 'you_gave'];

    public function bootstrap(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookCustomer::class);

        $warehouses = $this->allowedWarehouses($request->user('api'));
        $defaultWarehouse = $this->defaultWarehouseId($warehouses);

        return response()->json([
            'warehouses' => $warehouses,
            'defaultWarehouse' => $defaultWarehouse,
            'permissions' => [
                'view' => $this->userHasPermission($request->user('api'), 'record_book_view'),
                'create_customer' => $this->userHasPermission($request->user('api'), 'record_book_customer_create'),
                'edit_customer' => $this->userHasPermission($request->user('api'), 'record_book_customer_edit'),
                'delete_customer' => $this->userHasPermission($request->user('api'), 'record_book_customer_delete'),
                'create_entry' => $this->userHasPermission($request->user('api'), 'record_book_entry_create'),
                'edit_entry' => $this->userHasPermission($request->user('api'), 'record_book_entry_edit'),
                'delete_entry' => $this->userHasPermission($request->user('api'), 'record_book_entry_delete'),
                'print_export' => $this->userHasPermission($request->user('api'), 'record_book_print_export'),
            ],
        ]);
    }

    public function summary(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookCustomer::class);

        $warehouseId = $this->resolveWarehouseId($request);
        $totals = $this->totalsForWarehouse($warehouseId);

        $totalCustomers = RecordBookCustomer::where('deleted_at', null)
            ->where('warehouse_id', $warehouseId)
            ->count();

        return response()->json([
            'warehouse_id' => $warehouseId,
            'summary' => [
                'you_get_total' => $totals['you_get_total'],
                'you_gave_total' => $totals['you_gave_total'],
                'net_balance' => $totals['net_balance'],
                'balance_status' => $this->balanceStatus($totals['net_balance']),
                'total_customers' => $totalCustomers,
            ],
        ]);
    }

    public function customers(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookCustomer::class);

        $warehouseId = $this->resolveWarehouseId($request);
        $perPage = $this->perPage($request);
        $page = max((int) $request->get('page', 1), 1);
        $offset = ($page * $perPage) - $perPage;
        $order = $this->safeSort($request->get('SortField', 'id'), ['id', 'name', 'phone', 'shop_name', 'nickname', 'status', 'created_at']);
        $dir = strtolower($request->get('SortType', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = RecordBookCustomer::with('warehouse')
            ->where('deleted_at', null)
            ->where('warehouse_id', $warehouseId);

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('phone', 'LIKE', "%{$search}%")
                    ->orWhere('shop_name', 'LIKE', "%{$search}%")
                    ->orWhere('nickname', 'LIKE', "%{$search}%");
            });
        }

        $totalRows = $query->count();
        $rows = $query->orderBy($order, $dir)
            ->offset($offset)
            ->limit($perPage)
            ->get();

        $customerIds = $rows->pluck('id')->toArray();
        $totals = $this->totalsForCustomers($customerIds);
        $lastDates = $this->lastEntryDatesForCustomers($customerIds);

        $customers = [];
        foreach ($rows as $customer) {
            $customers[] = $this->formatCustomerRow($customer, $totals, $lastDates);
        }

        return response()->json([
            'customers' => $customers,
            'totalRows' => $totalRows,
        ]);
    }

    public function storeCustomer(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', RecordBookCustomer::class);

        $warehouseId = $this->resolveWarehouseId($request);

        $this->validate($request, [
            'name' => 'required|string|max:192',
            'phone' => [
                'required',
                'string',
                'max:64',
                Rule::unique('record_book_customers', 'phone')
                    ->where(function ($query) use ($warehouseId) {
                        return $query->where('warehouse_id', $warehouseId)
                            ->where('user_id', auth()->id())
                            ->whereNull('deleted_at');
                    }),
            ],
            'shop_name' => 'nullable|string|max:192',
            'nickname' => 'nullable|string|max:192',
            'address' => 'nullable|string|max:2000',
            'notes' => 'nullable|string|max:2000',
            'opening_balance' => 'nullable|numeric|min:0',
            'opening_balance_type' => [
                Rule::requiredIf(function () use ($request) {
                    return (float) $request->get('opening_balance', 0) > 0;
                }),
                'nullable',
                Rule::in($this->entryTypes),
            ],
        ]);

        $customer = DB::transaction(function () use ($request, $warehouseId) {
            $openingBalance = (float) $request->get('opening_balance', 0);
            $openingType = $openingBalance > 0 ? $request->get('opening_balance_type') : null;

            $customer = RecordBookCustomer::create([
                'user_id' => auth()->id(),
                'warehouse_id' => $warehouseId,
                'name' => $request->get('name'),
                'phone' => $request->get('phone'),
                'shop_name' => $request->get('shop_name'),
                'nickname' => $request->get('nickname'),
                'address' => $request->get('address'),
                'notes' => $request->get('notes'),
                'opening_balance' => $openingBalance,
                'opening_balance_type' => $openingType,
                'status' => 'active',
                'created_by' => auth()->id(),
            ]);

            if ($openingBalance > 0) {
                RecordBookEntry::create([
                    'user_id' => auth()->id(),
                    'record_book_customer_id' => $customer->id,
                    'warehouse_id' => $warehouseId,
                    'entry_type' => $openingType,
                    'amount' => $openingBalance,
                    'entry_date' => Carbon::today()->toDateString(),
                    'description' => 'Opening balance',
                    'reference_number' => 'OPENING-BALANCE',
                    'payment_method' => 'Opening Balance',
                    'created_by' => auth()->id(),
                ]);
            }

            return $customer;
        });

        return response()->json([
            'success' => true,
            'customer' => $this->formatCustomerRow($customer, $this->totalsForCustomers([$customer->id]), $this->lastEntryDatesForCustomers([$customer->id])),
        ]);
    }

    public function showCustomer(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookCustomer::class);

        $customer = $this->findAllowedCustomer($id, $request);
        $totals = $this->totalsForCustomers([$customer->id]);
        $lastDates = $this->lastEntryDatesForCustomers([$customer->id]);

        return response()->json([
            'customer' => $this->formatCustomerRow($customer, $totals, $lastDates, true),
        ]);
    }

    public function updateCustomer(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', RecordBookCustomer::class);

        $customer = $this->findAllowedCustomer($id, $request);
        $warehouseId = $request->filled('warehouse_id') ? $this->resolveWarehouseId($request) : $customer->warehouse_id;

        $this->validate($request, [
            'name' => 'required|string|max:192',
            'phone' => [
                'required',
                'string',
                'max:64',
                Rule::unique('record_book_customers', 'phone')
                    ->ignore($customer->id)
                    ->where(function ($query) use ($warehouseId) {
                        return $query->where('warehouse_id', $warehouseId)
                            ->where('user_id', auth()->id())
                            ->whereNull('deleted_at');
                    }),
            ],
            'shop_name' => 'nullable|string|max:192',
            'nickname' => 'nullable|string|max:192',
            'address' => 'nullable|string|max:2000',
            'notes' => 'nullable|string|max:2000',
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        if ((int) $warehouseId !== (int) $customer->warehouse_id && $customer->entries()->where('deleted_at', null)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Customer warehouse cannot be changed after entries have been recorded.',
            ], 422);
        }

        $customer->update([
            'warehouse_id' => $warehouseId,
            'name' => $request->get('name'),
            'phone' => $request->get('phone'),
            'shop_name' => $request->get('shop_name'),
            'nickname' => $request->get('nickname'),
            'address' => $request->get('address'),
            'notes' => $request->get('notes'),
            'status' => $request->get('status', $customer->status),
        ]);

        return response()->json(['success' => true]);
    }

    public function updateCustomerStatus(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', RecordBookCustomer::class);

        $this->validate($request, [
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $customer = $this->findAllowedCustomer($id, $request);
        $customer->update(['status' => $request->get('status')]);

        return response()->json(['success' => true]);
    }

    public function destroyCustomer(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'delete', RecordBookCustomer::class);

        $customer = $this->findAllowedCustomer($id, $request);
        $hasEntries = $customer->entries()->where('deleted_at', null)->exists();

        if ($hasEntries && ! $request->boolean('force_with_entries')) {
            return response()->json([
                'success' => false,
                'requires_confirmation' => true,
                'message' => 'This customer has ledger entries. Confirm again to archive the customer while preserving the financial records.',
            ], 409);
        }

        $customer->update(['deleted_at' => Carbon::now()]);

        return response()->json(['success' => true]);
    }

    public function combinedEntries(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookEntry::class);

        $warehouseId = $this->resolveWarehouseId($request);

        return response()->json($this->paginateEntries($request, $warehouseId));
    }

    public function customerEntries(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'view', RecordBookEntry::class);

        $customer = $this->findAllowedCustomer($id, $request);

        return response()->json($this->paginateEntries($request, $customer->warehouse_id, $customer));
    }

    public function storeEntry(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'create', RecordBookEntry::class);

        $customer = $this->findAllowedCustomer($id, $request);

        if ($customer->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'This customer is inactive. Activate the customer before adding new entries.',
            ], 422);
        }

        $this->validateEntry($request);

        $attachment = $this->storeAttachment($request);

        RecordBookEntry::create([
            'user_id' => auth()->id(),
            'record_book_customer_id' => $customer->id,
            'warehouse_id' => $customer->warehouse_id,
            'entry_type' => $request->get('entry_type'),
            'amount' => $request->get('amount'),
            'entry_date' => $request->get('entry_date', Carbon::today()->toDateString()),
            'description' => $request->get('description'),
            'reference_number' => $request->get('reference_number'),
            'payment_method' => $request->get('payment_method'),
            'attachment' => $attachment,
            'created_by' => auth()->id(),
        ]);

        return response()->json(['success' => true]);
    }

    public function updateEntry(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', RecordBookEntry::class);

        $entry = $this->findAllowedEntry($id, $request);
        $this->validateEntry($request, false);

        $attachment = $entry->attachment;
        if ($request->hasFile('attachment')) {
            $attachment = $this->storeAttachment($request);
        }

        $entry->update([
            'entry_type' => $request->get('entry_type'),
            'amount' => $request->get('amount'),
            'entry_date' => $request->get('entry_date'),
            'description' => $request->get('description'),
            'reference_number' => $request->get('reference_number'),
            'payment_method' => $request->get('payment_method'),
            'attachment' => $attachment,
            'updated_by' => auth()->id(),
        ]);

        return response()->json(['success' => true]);
    }

    public function destroyEntry(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'delete', RecordBookEntry::class);

        $entry = $this->findAllowedEntry($id, $request);
        $entry->update([
            'deleted_at' => Carbon::now(),
            'updated_by' => auth()->id(),
        ]);

        return response()->json(['success' => true]);
    }

    protected function paginateEntries(Request $request, $warehouseId, RecordBookCustomer $customer = null)
    {
        $perPage = $this->perPage($request);
        $page = max((int) $request->get('page', 1), 1);
        $offset = ($page * $perPage) - $perPage;
        $dir = strtolower($request->get('SortType', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = RecordBookEntry::with(['customer', 'creator'])
            ->where('record_book_entries.deleted_at', null)
            ->where('record_book_entries.warehouse_id', $warehouseId)
            ->whereHas('customer', function ($q) {
                $q->where('deleted_at', null);
            });

        if ($customer) {
            $query->where('record_book_customer_id', $customer->id);
        } elseif ($request->filled('customer_id')) {
            $query->where('record_book_customer_id', $request->get('customer_id'));
        }

        if ($request->filled('entry_type') && in_array($request->get('entry_type'), $this->entryTypes)) {
            $query->where('entry_type', $request->get('entry_type'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('entry_date', '>=', $request->get('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('entry_date', '<=', $request->get('date_to'));
        }

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('description', 'LIKE', "%{$search}%")
                    ->orWhere('reference_number', 'LIKE', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('phone', 'LIKE', "%{$search}%")
                            ->orWhere('shop_name', 'LIKE', "%{$search}%")
                            ->orWhere('nickname', 'LIKE', "%{$search}%");
                    });
            });
        }

        $totalRows = $query->count();
        $entries = $query->orderBy('entry_date', $dir)
            ->orderBy('id', $dir)
            ->offset($offset)
            ->limit($perPage)
            ->get();

        $customerIds = $entries->pluck('record_book_customer_id')->unique()->toArray();
        $totals = $this->totalsForCustomers($customerIds);
        $runningBalances = $customer ? $this->runningBalances($customer->id, $entries) : [];

        $rows = [];
        foreach ($entries as $entry) {
            $customerTotal = isset($totals[$entry->record_book_customer_id]) ? $totals[$entry->record_book_customer_id] : $this->emptyTotals();
            $customerBalance = $customerTotal['you_get_total'] - $customerTotal['you_gave_total'];

            $rows[] = [
                'id' => $entry->id,
                'record_book_customer_id' => $entry->record_book_customer_id,
                'date' => $entry->entry_date,
                'entry_date' => $entry->entry_date,
                'customer' => $entry->customer ? $entry->customer->name : '',
                'phone' => $entry->customer ? $entry->customer->phone : '',
                'description' => $entry->description,
                'reference_number' => $entry->reference_number,
                'entry_type' => $entry->entry_type,
                'entry_type_label' => $this->entryTypeLabel($entry->entry_type),
                'amount' => (float) $entry->amount,
                'you_get_amount' => $entry->entry_type === 'you_get' ? (float) $entry->amount : 0,
                'you_gave_amount' => $entry->entry_type === 'you_gave' ? (float) $entry->amount : 0,
                'current_customer_balance' => $customerBalance,
                'customer_balance_status' => $this->balanceStatus($customerBalance),
                'running_balance' => isset($runningBalances[$entry->id]) ? $runningBalances[$entry->id] : null,
                'running_balance_status' => isset($runningBalances[$entry->id]) ? $this->balanceStatus($runningBalances[$entry->id]) : null,
                'payment_method' => $entry->payment_method,
                'attachment' => $entry->attachment,
                'created_by' => $entry->creator ? trim($entry->creator->firstname . ' ' . $entry->creator->lastname) : '',
            ];
        }

        return [
            'entries' => $rows,
            'totalRows' => $totalRows,
        ];
    }

    protected function validateEntry(Request $request, $entryDateNullable = true)
    {
        $dateRule = $entryDateNullable ? 'nullable|date' : 'required|date';

        $this->validate($request, [
            'entry_type' => ['required', Rule::in($this->entryTypes)],
            'amount' => 'required|numeric|min:0.01',
            'entry_date' => $dateRule,
            'description' => 'nullable|string|max:2000',
            'reference_number' => 'nullable|string|max:192',
            'payment_method' => 'nullable|string|max:80',
            'attachment' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:2048',
        ]);
    }

    protected function storeAttachment(Request $request)
    {
        if (! $request->hasFile('attachment')) {
            return null;
        }

        $directory = public_path('images/record_book');
        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $file = $request->file('attachment');
        // Use the extension detected from the file's contents, never the
        // client-supplied one (a valid PNG named x.php would otherwise be saved as .php).
        $extension = strtolower((string) $file->guessExtension());
        if (! in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'pdf'], true)) {
            abort(422, 'Unsupported attachment type.');
        }
        $baseName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $safeName = preg_replace('/[^A-Za-z0-9_-]/', '-', $baseName);
        $filename = time() . '-' . uniqid() . '-' . trim($safeName, '-') . '.' . $extension;

        $file->move($directory, $filename);

        return '/images/record_book/' . $filename;
    }

    protected function resolveWarehouseId(Request $request)
    {
        $warehouses = $this->allowedWarehouses($request->user('api'));
        $allowedIds = $warehouses->pluck('id')->map(function ($id) {
            return (int) $id;
        })->toArray();

        if (empty($allowedIds)) {
            abort(403, 'No warehouse access is assigned to this user.');
        }

        $warehouseId = $request->get('warehouse_id');
        if (! $warehouseId) {
            $warehouseId = $this->defaultWarehouseId($warehouses);
        }

        if (! in_array((int) $warehouseId, $allowedIds)) {
            abort(403, 'You are not allowed to access this warehouse.');
        }

        return (int) $warehouseId;
    }

    protected function allowedWarehouses($user)
    {
        if ($user->is_all_warehouses) {
            return Warehouse::where('deleted_at', null)->get(['id', 'name']);
        }

        $warehouseIds = UserWarehouse::where('user_id', $user->id)->pluck('warehouse_id')->toArray();

        return Warehouse::where('deleted_at', null)
            ->whereIn('id', $warehouseIds)
            ->get(['id', 'name']);
    }

    protected function defaultWarehouseId($warehouses)
    {
        $allowedIds = $warehouses->pluck('id')->map(function ($id) {
            return (int) $id;
        })->toArray();

        $settings = Setting::where('deleted_at', null)->first();
        if ($settings && $settings->warehouse_id && in_array((int) $settings->warehouse_id, $allowedIds)) {
            return (int) $settings->warehouse_id;
        }

        return count($allowedIds) ? (int) $allowedIds[0] : '';
    }

    protected function findAllowedCustomer($id, Request $request)
    {
        $customer = RecordBookCustomer::with('warehouse')
            ->where('deleted_at', null)
            ->where('id', $id)
            ->firstOrFail();

        $allowedWarehouseIds = $this->allowedWarehouses($request->user('api'))->pluck('id')->map(function ($id) {
            return (int) $id;
        })->toArray();

        if (! in_array((int) $customer->warehouse_id, $allowedWarehouseIds)) {
            abort(403, 'You are not allowed to access this customer.');
        }

        return $customer;
    }

    protected function findAllowedEntry($id, Request $request)
    {
        $entry = RecordBookEntry::with('customer')
            ->where('deleted_at', null)
            ->where('id', $id)
            ->firstOrFail();

        $allowedWarehouseIds = $this->allowedWarehouses($request->user('api'))->pluck('id')->map(function ($id) {
            return (int) $id;
        })->toArray();

        if (! $entry->customer || $entry->customer->deleted_at || ! in_array((int) $entry->warehouse_id, $allowedWarehouseIds)) {
            abort(403, 'You are not allowed to access this entry.');
        }

        return $entry;
    }

    protected function totalsForWarehouse($warehouseId)
    {
        $row = RecordBookEntry::where('deleted_at', null)
            ->where('warehouse_id', $warehouseId)
            ->selectRaw("COALESCE(SUM(CASE WHEN entry_type = 'you_get' THEN amount ELSE 0 END), 0) as you_get_total")
            ->selectRaw("COALESCE(SUM(CASE WHEN entry_type = 'you_gave' THEN amount ELSE 0 END), 0) as you_gave_total")
            ->first();

        $youGet = (float) $row->you_get_total;
        $youGave = (float) $row->you_gave_total;

        return [
            'you_get_total' => $youGet,
            'you_gave_total' => $youGave,
            'net_balance' => $youGet - $youGave,
        ];
    }

    protected function totalsForCustomers(array $customerIds)
    {
        if (empty($customerIds)) {
            return [];
        }

        $rows = RecordBookEntry::where('deleted_at', null)
            ->whereIn('record_book_customer_id', $customerIds)
            ->select('record_book_customer_id')
            ->selectRaw("COALESCE(SUM(CASE WHEN entry_type = 'you_get' THEN amount ELSE 0 END), 0) as you_get_total")
            ->selectRaw("COALESCE(SUM(CASE WHEN entry_type = 'you_gave' THEN amount ELSE 0 END), 0) as you_gave_total")
            ->groupBy('record_book_customer_id')
            ->get();

        $totals = [];
        foreach ($rows as $row) {
            $totals[$row->record_book_customer_id] = [
                'you_get_total' => (float) $row->you_get_total,
                'you_gave_total' => (float) $row->you_gave_total,
            ];
        }

        return $totals;
    }

    protected function lastEntryDatesForCustomers(array $customerIds)
    {
        if (empty($customerIds)) {
            return [];
        }

        return RecordBookEntry::where('deleted_at', null)
            ->whereIn('record_book_customer_id', $customerIds)
            ->select('record_book_customer_id')
            ->selectRaw('MAX(entry_date) as last_entry_date')
            ->groupBy('record_book_customer_id')
            ->pluck('last_entry_date', 'record_book_customer_id')
            ->toArray();
    }

    protected function runningBalances($customerId, $entries)
    {
        if ($entries->isEmpty()) {
            return [];
        }

        $ordered = $entries->sortBy(function ($entry) {
            return $entry->entry_date . '-' . str_pad($entry->id, 12, '0', STR_PAD_LEFT);
        })->values();

        $first = $ordered->first();
        $last = $ordered->last();

        $base = RecordBookEntry::where('deleted_at', null)
            ->where('record_book_customer_id', $customerId)
            ->where(function ($query) use ($first) {
                $query->whereDate('entry_date', '<', $first->entry_date)
                    ->orWhere(function ($q) use ($first) {
                        $q->whereDate('entry_date', $first->entry_date)
                            ->where('id', '<', $first->id);
                    });
            })
            ->selectRaw("COALESCE(SUM(CASE WHEN entry_type = 'you_get' THEN amount ELSE -amount END), 0) as balance")
            ->first();

        $rangeEntries = RecordBookEntry::where('deleted_at', null)
            ->where('record_book_customer_id', $customerId)
            ->where(function ($query) use ($first) {
                $query->whereDate('entry_date', '>', $first->entry_date)
                    ->orWhere(function ($q) use ($first) {
                        $q->whereDate('entry_date', $first->entry_date)
                            ->where('id', '>=', $first->id);
                    });
            })
            ->where(function ($query) use ($last) {
                $query->whereDate('entry_date', '<', $last->entry_date)
                    ->orWhere(function ($q) use ($last) {
                        $q->whereDate('entry_date', $last->entry_date)
                            ->where('id', '<=', $last->id);
                    });
            })
            ->orderBy('entry_date', 'asc')
            ->orderBy('id', 'asc')
            ->get(['id', 'entry_type', 'amount']);

        $pageIds = $entries->pluck('id')->toArray();
        $balance = (float) $base->balance;
        $balances = [];

        foreach ($rangeEntries as $entry) {
            $balance += $entry->entry_type === 'you_get' ? (float) $entry->amount : -((float) $entry->amount);
            if (in_array($entry->id, $pageIds)) {
                $balances[$entry->id] = $balance;
            }
        }

        return $balances;
    }

    protected function formatCustomerRow(RecordBookCustomer $customer, array $totals, array $lastDates, $withDetails = false)
    {
        $customerTotals = isset($totals[$customer->id]) ? $totals[$customer->id] : $this->emptyTotals();
        $balance = $customerTotals['you_get_total'] - $customerTotals['you_gave_total'];

        $row = [
            'id' => $customer->id,
            'warehouse_id' => $customer->warehouse_id,
            'warehouse_name' => $customer->warehouse ? $customer->warehouse->name : '',
            'name' => $customer->name,
            'phone' => $customer->phone,
            'shop_name' => $customer->shop_name,
            'nickname' => $customer->nickname,
            'address' => $customer->address,
            'notes' => $customer->notes,
            'status' => $customer->status,
            'opening_balance' => (float) $customer->opening_balance,
            'opening_balance_type' => $customer->opening_balance_type,
            'you_get_total' => $customerTotals['you_get_total'],
            'you_gave_total' => $customerTotals['you_gave_total'],
            'current_balance' => $balance,
            'balance_status' => $this->balanceStatus($balance),
            'last_entry_date' => isset($lastDates[$customer->id]) ? $lastDates[$customer->id] : null,
        ];

        if ($withDetails) {
            $row['created_by'] = $customer->creator ? trim($customer->creator->firstname . ' ' . $customer->creator->lastname) : '';
        }

        return $row;
    }

    protected function emptyTotals()
    {
        return [
            'you_get_total' => 0,
            'you_gave_total' => 0,
        ];
    }

    protected function entryTypeLabel($entryType)
    {
        return $entryType === 'you_get' ? 'You Get' : 'You Gave';
    }

    protected function balanceStatus($balance)
    {
        if ($balance > 0) {
            return 'You Get';
        }

        if ($balance < 0) {
            return 'You Gave';
        }

        return 'Settled';
    }

    protected function perPage(Request $request)
    {
        $perPage = (int) $request->get('limit', 10);

        if ($perPage === -1) {
            return 1000;
        }

        return min(max($perPage, 1), 100);
    }

    protected function safeSort($sort, array $allowed)
    {
        return in_array($sort, $allowed) ? $sort : 'id';
    }

    protected function userHasPermission($user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user->hasRole($permission->roles);
    }
}
