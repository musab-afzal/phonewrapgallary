<?php

namespace App\Http\Controllers;

use App\Models\LedgerParty;
use App\Models\LedgerTransaction;
use App\Models\LedgerTransactionItem;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\product_warehouse;
use App\Models\Setting;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Ledger (khata) for shopkeepers / market people.
 *
 * A party has an opening balance and a list of dated entries:
 *   sale        goods given to the party at a manual price   (balance goes up)
 *   return      goods the party brought back                 (balance goes down)
 *   payment_in  money received from the party                (balance goes down)
 *   payment_out money given to the party                     (balance goes up)
 *
 * Balance > 0: the party owes the shop. Balance < 0: the shop owes the party.
 * Goods lines are either a product from the catalogue (stock is moved in the chosen
 * warehouse) or a custom item typed in by hand (no stock).
 */
class LedgerController extends BaseController
{
    const GOODS_TYPES = ['sale', 'return'];
    const PAYMENT_TYPES = ['payment_in', 'payment_out'];

    //---------------- Page setup -----------------\\

    public function bootstrap(Request $request)
    {
        $this->authorizePermission($request, 'ledger_view');
        $user = $request->user('api');

        $warehouses = $this->allowedWarehouses($user);
        $settings = Setting::where('deleted_at', '=', null)->first();
        $default = '';
        if ($settings && $settings->warehouse_id && $warehouses->contains('id', $settings->warehouse_id)) {
            $default = $settings->warehouse_id;
        } elseif ($warehouses->count()) {
            $default = $warehouses->first()->id;
        }

        return response()->json([
            'warehouses' => $warehouses,
            'defaultWarehouse' => $default,
            'permissions' => [
                'view' => true,
                'add' => $this->can($user, 'ledger_add'),
                'edit' => $this->can($user, 'ledger_edit'),
                'delete' => $this->can($user, 'ledger_delete'),
            ],
            'company' => $settings ? [
                'CompanyName' => $settings->CompanyName,
                'CompanyPhone' => $settings->CompanyPhone,
                'CompanyAdress' => $settings->CompanyAdress,
                'logo' => $settings->logo,
            ] : null,
        ]);
    }

    //---------------- Parties -----------------\\

    public function parties(Request $request)
    {
        $this->authorizePermission($request, 'ledger_view');

        $query = LedgerParty::where('deleted_at', '=', null);

        if ($request->filled('search')) {
            $search = '%' . trim($request->search) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', $search)
                    ->orWhere('phone', 'LIKE', $search)
                    ->orWhere('shop_name', 'LIKE', $search);
            });
        }

        $parties = $query->orderBy('name')->get();
        $totals = $this->totalsForParties($parties->pluck('id')->all());

        $rows = [];
        $summary = ['receivable' => 0, 'payable' => 0, 'parties' => $parties->count()];

        foreach ($parties as $party) {
            $row = $this->partyRow($party, isset($totals[$party->id]) ? $totals[$party->id] : null);
            if ($row['balance'] > 0) {
                $summary['receivable'] += $row['balance'];
            } elseif ($row['balance'] < 0) {
                $summary['payable'] += abs($row['balance']);
            }
            $rows[] = $row;
        }

        // filter by who owes whom
        $filter = $request->input('balance');
        if ($filter === 'receivable') {
            $rows = array_values(array_filter($rows, function ($row) {
                return $row['balance'] > 0;
            }));
        } elseif ($filter === 'payable') {
            $rows = array_values(array_filter($rows, function ($row) {
                return $row['balance'] < 0;
            }));
        }

        $summary['receivable'] = round($summary['receivable'], 2);
        $summary['payable'] = round($summary['payable'], 2);
        $summary['net'] = round($summary['receivable'] - $summary['payable'], 2);

        return response()->json(['parties' => $rows, 'summary' => $summary]);
    }

    public function storeParty(Request $request)
    {
        $this->authorizePermission($request, 'ledger_add');
        $data = $this->validateParty($request);

        $party = LedgerParty::create(array_merge($data, [
            'created_by' => Auth::id(),
            'status' => 'active',
        ]));

        return response()->json(['success' => true, 'party' => $this->partyRow($party, null)]);
    }

    public function updateParty(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_edit');
        $party = $this->findParty($id);
        $party->update($this->validateParty($request));

        return response()->json(['success' => true]);
    }

    public function destroyParty(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_delete');
        $party = $this->findParty($id);

        DB::transaction(function () use ($party) {
            // every entry is undone first, so goods go back to / come out of stock correctly
            $entries = LedgerTransaction::with('items')
                ->where('ledger_party_id', $party->id)
                ->where('deleted_at', '=', null)
                ->get();

            foreach ($entries as $entry) {
                $this->undoStock($entry);
                // deleted_at is not mass assignable, so it is set directly
                $entry->deleted_at = Carbon::now();
                $entry->save();
            }

            $party->deleted_at = Carbon::now();
            $party->save();
        }, 3);

        return response()->json(['success' => true]);
    }

    //---------------- One party: details + statement -----------------\\

    public function showParty(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_view');
        $party = $this->findParty($id);

        $from = $this->parseDay($request->input('from'));
        $to = $this->parseDay($request->input('to'));

        $entries = LedgerTransaction::with('items', 'warehouse:id,name', 'creator:id,username')
            ->where('ledger_party_id', $party->id)
            ->where('deleted_at', '=', null)
            ->orderBy('date', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $balance = (float) $party->opening_balance;
        $brought_forward = $balance;
        $rows = [];
        $period = ['sale' => 0, 'return' => 0, 'payment_in' => 0, 'payment_out' => 0];

        foreach ($entries as $entry) {
            $signed = $entry->signedAmount();
            $balance += $signed;
            $day = Carbon::parse($entry->date)->toDateString();

            if ($from && $day < $from) {
                $brought_forward = $balance;
                continue;
            }
            if ($to && $day > $to) {
                continue;
            }

            $period[$entry->type] += (float) $entry->amount;
            $rows[] = $this->entryRow($entry, $balance);
        }

        $totals = $this->totalsForParties([$party->id]);

        return response()->json([
            'party' => $this->partyRow($party, isset($totals[$party->id]) ? $totals[$party->id] : null),
            'entries' => array_reverse($rows), // newest first
            'brought_forward' => round($brought_forward, 2),
            'has_brought_forward' => (bool) $from,
            'period' => array_map(function ($value) {
                return round($value, 2);
            }, $period),
            'from' => $from,
            'to' => $to,
        ]);
    }

    //---------------- Entries -----------------\\

    public function showTransaction(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_view');
        $entry = $this->findTransaction($id);
        $entry->load('items', 'warehouse:id,name', 'creator:id,username', 'party');

        $row = $this->entryRow($entry, null);
        $row['party'] = $entry->party ? [
            'id' => $entry->party->id,
            'name' => $entry->party->name,
            'phone' => $entry->party->phone,
            'shop_name' => $entry->party->shop_name,
        ] : null;

        return response()->json(['entry' => $row]);
    }

    public function storeTransaction(Request $request)
    {
        $this->authorizePermission($request, 'ledger_add');
        $data = $this->validateTransaction($request);
        $party = $this->findParty($data['ledger_party_id']);

        $entry = DB::transaction(function () use ($data, $party, $request) {
            $entry = LedgerTransaction::create([
                'ledger_party_id' => $party->id,
                'warehouse_id' => $data['warehouse_id'],
                'Ref' => $this->nextRef($data['type']),
                'type' => $data['type'],
                'date' => $data['date'],
                'amount' => 0,
                'payment_method' => $data['payment_method'],
                'notes' => $data['notes'],
                'created_by' => Auth::id(),
            ]);

            $entry->update(['amount' => $this->saveLines($entry, $data)]);

            // money handed over together with the goods becomes its own payment entry
            $paid_now = round((float) $request->input('paid_now', 0), 2);
            if ($paid_now > 0 && in_array($data['type'], self::GOODS_TYPES)) {
                $payment_type = $data['type'] === 'sale' ? 'payment_in' : 'payment_out';
                LedgerTransaction::create([
                    'ledger_party_id' => $party->id,
                    'warehouse_id' => $data['warehouse_id'],
                    'Ref' => $this->nextRef($payment_type),
                    'type' => $payment_type,
                    // same moment as the goods; it is saved after them, so it is listed after them
                    'date' => $data['date'],
                    'amount' => $paid_now,
                    'payment_method' => $data['payment_method'] ?: 'Cash',
                    'notes' => 'With ' . $entry->Ref,
                    'created_by' => Auth::id(),
                ]);
            }

            return $entry;
        }, 3);

        return response()->json(['success' => true, 'id' => $entry->id]);
    }

    public function updateTransaction(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_edit');
        $entry = $this->findTransaction($id);
        $entry->load('items');

        // the type of an entry cannot change: goods stay goods, money stays money
        $request->merge(['type' => $entry->type, 'ledger_party_id' => $entry->ledger_party_id]);
        $data = $this->validateTransaction($request);

        DB::transaction(function () use ($entry, $data) {
            // put stock back as it was before this entry, then apply the corrected lines
            $this->undoStock($entry);
            $entry->items()->delete();

            $entry->warehouse_id = $data['warehouse_id'];
            $entry->date = $data['date'];
            $entry->payment_method = $data['payment_method'];
            $entry->notes = $data['notes'];
            $entry->updated_by = Auth::id();
            $entry->amount = $this->saveLines($entry, $data);
            $entry->save();
        }, 3);

        return response()->json(['success' => true]);
    }

    public function destroyTransaction(Request $request, $id)
    {
        $this->authorizePermission($request, 'ledger_delete');
        $entry = $this->findTransaction($id);
        $entry->load('items');

        DB::transaction(function () use ($entry) {
            $this->undoStock($entry);
            $entry->deleted_at = Carbon::now();
            $entry->updated_by = Auth::id();
            $entry->save();
        }, 3);

        return response()->json(['success' => true]);
    }

    // ------------------------------------------------------------------
    // Lines + stock
    // ------------------------------------------------------------------

    /**
     * Saves the goods lines of an entry (moving stock for catalogue products)
     * and returns the amount of the entry.
     */
    protected function saveLines(LedgerTransaction $entry, array $data)
    {
        if (in_array($entry->type, self::PAYMENT_TYPES)) {
            return round((float) $data['amount'], 2);
        }

        $amount = 0;

        foreach ($data['items'] as $index => $line) {
            $quantity = round((float) $line['quantity'], 3);
            $price = round((float) $line['price'], 2);
            $total = round($quantity * $price, 2);
            $name = trim((string) (isset($line['name']) ? $line['name'] : ''));
            $product_id = !empty($line['product_id']) ? (int) $line['product_id'] : null;
            $variant_id = !empty($line['product_variant_id']) ? (int) $line['product_variant_id'] : null;
            $moved = 0;

            if ($product_id) {
                $product = Product::with('unitSale')->where('deleted_at', '=', null)->where('id', $product_id)->first();
                if (!$product) {
                    throw ValidationException::withMessages([
                        'items' => ['Item ' . ($index + 1) . ': this product no longer exists.'],
                    ]);
                }

                $variant = $variant_id ? ProductVariant::where('product_id', $product_id)->where('id', $variant_id)->first() : null;
                if ($name === '') {
                    $name = $variant ? '[' . $variant->name . ']' . $product->name : $product->name;
                }

                if ($product->type != 'is_service') {
                    $moved = $this->moveStock($entry, $product, $variant_id, $quantity, $name);
                }
            }

            LedgerTransactionItem::create([
                'ledger_transaction_id' => $entry->id,
                'product_id' => $product_id,
                'product_variant_id' => $variant_id,
                'name' => mb_substr($name, 0, 190),
                'quantity' => $quantity,
                'price' => $price,
                'total' => $total,
                'stock_quantity' => $moved,
            ]);

            $amount += $total;
        }

        return round($amount, 2);
    }

    /**
     * Goods given (sale) leave the warehouse, goods returned come back.
     * Returns the quantity moved, in the product's base unit.
     */
    protected function moveStock(LedgerTransaction $entry, Product $product, $variant_id, $quantity, $name)
    {
        $unit = $product['unitSale'];
        if ($unit && (float) $unit->operator_value != 0) {
            $base = $unit->operator == '/' ? $quantity / $unit->operator_value : $quantity * $unit->operator_value;
        } else {
            $base = $quantity;
        }

        $stock = $this->stockRow($entry->warehouse_id, $product->id, $variant_id);

        if ($entry->type === 'sale') {
            $available = $stock ? (float) $stock->qte : 0;
            if (!$stock || $available + 0.0001 < $base) {
                throw ValidationException::withMessages([
                    'items' => ['Not enough stock for "' . $name . '". Available: ' . rtrim(rtrim(number_format($available, 3, '.', ''), '0'), '.')],
                ]);
            }
            $stock->qte -= $base;
            $stock->save();
        } else {
            if (!$stock) {
                $stock = product_warehouse::create([
                    'product_id' => $product->id,
                    'warehouse_id' => $entry->warehouse_id,
                    'qte' => 0,
                    'manage_stock' => 1,
                ]);
                if ($variant_id) {
                    DB::table('product_warehouse')->where('id', $stock->id)->update(['product_variant_id' => $variant_id]);
                }
            }
            $stock->qte += $base;
            $stock->save();
        }

        return round($base, 4);
    }

    /** Reverse whatever stock the lines of this entry moved. */
    protected function undoStock(LedgerTransaction $entry)
    {
        if (!in_array($entry->type, self::GOODS_TYPES)) {
            return;
        }

        foreach ($entry->items as $item) {
            if (!$item->product_id || $item->stock_quantity <= 0) {
                continue;
            }

            $stock = $this->stockRow($entry->warehouse_id, $item->product_id, $item->product_variant_id);
            if (!$stock) {
                continue;
            }

            $stock->qte += $entry->type === 'sale' ? $item->stock_quantity : -$item->stock_quantity;
            $stock->save();
        }
    }

    protected function stockRow($warehouse_id, $product_id, $variant_id)
    {
        $query = product_warehouse::where('deleted_at', '=', null)
            ->where('warehouse_id', $warehouse_id)
            ->where('product_id', $product_id);

        if ($variant_id) {
            $query->where('product_variant_id', $variant_id);
        } else {
            $query->whereNull('product_variant_id');
        }

        return $query->first();
    }

    // ------------------------------------------------------------------
    // Validation + helpers
    // ------------------------------------------------------------------

    protected function validateParty(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:190',
            'phone' => 'nullable|string|max:60',
            'shop_name' => 'nullable|string|max:190',
            'address' => 'nullable|string|max:1000',
            'notes' => 'nullable|string|max:2000',
            'opening_balance' => 'nullable|numeric',
            'opening_type' => 'nullable|in:receivable,payable',
        ]);

        // the form sends a positive amount + who owes whom
        $opening = abs((float) $request->input('opening_balance', 0));
        if ($request->input('opening_type') === 'payable') {
            $opening = -$opening;
        }

        return [
            'name' => trim($request->name),
            'phone' => $request->phone,
            'shop_name' => $request->shop_name,
            'address' => $request->address,
            'notes' => $request->notes,
            'opening_balance' => round($opening, 2),
        ];
    }

    protected function validateTransaction(Request $request)
    {
        $request->validate([
            'ledger_party_id' => 'required|integer',
            'type' => 'required|in:sale,return,payment_in,payment_out',
            'date' => 'required|date',
            'warehouse_id' => 'nullable|integer',
            'payment_method' => 'nullable|string|max:80',
            'notes' => 'nullable|string|max:2000',
            'paid_now' => 'nullable|numeric|min:0',
        ]);

        $type = $request->type;
        $warehouse_id = null;
        $items = [];
        $amount = 0;

        if (in_array($type, self::GOODS_TYPES)) {
            $request->validate([
                'items' => 'required|array|min:1',
                'items.*.quantity' => 'required|numeric|gt:0',
                'items.*.price' => 'required|numeric|min:0',
                'items.*.name' => 'nullable|string|max:190',
                'items.*.product_id' => 'nullable|integer',
                'items.*.product_variant_id' => 'nullable|integer',
            ], [
                'items.required' => 'Add at least one item.',
                'items.min' => 'Add at least one item.',
                'items.*.quantity.gt' => 'Quantity must be more than 0.',
            ]);

            $items = $request->input('items');
            $needs_warehouse = false;
            foreach ($items as $index => $line) {
                if (empty($line['product_id']) && trim((string) (isset($line['name']) ? $line['name'] : '')) === '') {
                    throw ValidationException::withMessages([
                        'items' => ['Item ' . ($index + 1) . ': type a name for the custom item.'],
                    ]);
                }
                if (!empty($line['product_id'])) {
                    $needs_warehouse = true;
                }
            }

            $allowed = $this->allowedWarehouses($request->user('api'))->pluck('id')->map(function ($id) {
                return (int) $id;
            })->all();

            if ($request->filled('warehouse_id') && in_array((int) $request->warehouse_id, $allowed)) {
                $warehouse_id = (int) $request->warehouse_id;
            } elseif ($needs_warehouse) {
                throw ValidationException::withMessages([
                    'warehouse_id' => ['Choose the warehouse the goods come from.'],
                ]);
            }
        } else {
            $request->validate(['amount' => 'required|numeric|gt:0'], [
                'amount.gt' => 'Amount must be more than 0.',
            ]);
            $amount = (float) $request->amount;
        }

        return [
            'ledger_party_id' => (int) $request->ledger_party_id,
            'type' => $type,
            'date' => Carbon::parse($request->date)->format('Y-m-d H:i:s'),
            'warehouse_id' => $warehouse_id,
            'payment_method' => $request->payment_method,
            'notes' => $request->notes,
            'items' => $items,
            'amount' => $amount,
        ];
    }

    /** Next reference of a type, e.g. LS_1111 (goods given), LR_ (return), LP_ (money). */
    protected function nextRef($type)
    {
        $prefix = $type === 'sale' ? 'LS' : ($type === 'return' ? 'LR' : 'LP');

        $last = LedgerTransaction::where('Ref', 'LIKE', $prefix . '\_%')->orderBy('id', 'desc')->value('Ref');
        $number = 1111;
        if ($last && preg_match('/_(\d+)$/', $last, $match)) {
            $number = (int) $match[1] + 1;
        }

        return $prefix . '_' . $number;
    }

    /** [party id => ['sale' => x, 'return' => x, 'payment_in' => x, 'payment_out' => x, 'last' => datetime]] */
    protected function totalsForParties(array $ids)
    {
        if (!count($ids)) {
            return [];
        }

        $rows = LedgerTransaction::whereIn('ledger_party_id', $ids)
            ->where('deleted_at', '=', null)
            ->groupBy('ledger_party_id', 'type')
            ->get(['ledger_party_id', 'type', DB::raw('SUM(amount) as total'), DB::raw('MAX(date) as last_date')]);

        $out = [];
        foreach ($rows as $row) {
            $id = $row->ledger_party_id;
            if (!isset($out[$id])) {
                $out[$id] = ['sale' => 0, 'return' => 0, 'payment_in' => 0, 'payment_out' => 0, 'last' => null];
            }
            $out[$id][$row->type] = (float) $row->total;
            if (!$out[$id]['last'] || $row->last_date > $out[$id]['last']) {
                $out[$id]['last'] = $row->last_date;
            }
        }

        return $out;
    }

    protected function partyRow(LedgerParty $party, $totals)
    {
        $totals = $totals ?: ['sale' => 0, 'return' => 0, 'payment_in' => 0, 'payment_out' => 0, 'last' => null];
        $opening = (float) $party->opening_balance;
        $balance = $opening + $totals['sale'] + $totals['payment_out'] - $totals['return'] - $totals['payment_in'];

        return [
            'id' => $party->id,
            'name' => $party->name,
            'phone' => $party->phone,
            'shop_name' => $party->shop_name,
            'address' => $party->address,
            'notes' => $party->notes,
            'opening_balance' => round(abs($opening), 2),
            'opening_type' => $opening < 0 ? 'payable' : 'receivable',
            'opening_signed' => round($opening, 2),
            'total_given' => round($totals['sale'], 2),
            'total_returned' => round($totals['return'], 2),
            'total_received' => round($totals['payment_in'], 2),
            'total_paid' => round($totals['payment_out'], 2),
            'balance' => round($balance, 2),
            'last_activity' => $totals['last'],
            'created_at' => $party->created_at ? $party->created_at->toDateTimeString() : null,
        ];
    }

    protected function entryRow(LedgerTransaction $entry, $balance)
    {
        $date = Carbon::parse($entry->date);
        $signed = $entry->signedAmount();

        return [
            'id' => $entry->id,
            'Ref' => $entry->Ref,
            'type' => $entry->type,
            'date' => $date->format('Y-m-d H:i'),
            'date_display' => $date->format('d M Y'),
            'time_display' => $date->format('h:i A'),
            'warehouse_id' => $entry->warehouse_id,
            'warehouse' => $entry->warehouse ? $entry->warehouse->name : null,
            'amount' => round((float) $entry->amount, 2),
            // debit: the party owes more, credit: the party owes less
            'debit' => $signed > 0 ? round($signed, 2) : 0,
            'credit' => $signed < 0 ? round(abs($signed), 2) : 0,
            'balance' => $balance === null ? null : round($balance, 2),
            'payment_method' => $entry->payment_method,
            'notes' => $entry->notes,
            'created_by' => $entry->creator ? $entry->creator->username : null,
            'items' => $entry->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product_variant_id' => $item->product_variant_id,
                    'is_custom' => $item->product_id ? false : true,
                    'name' => $item->name,
                    'quantity' => (float) $item->quantity,
                    'price' => (float) $item->price,
                    'total' => (float) $item->total,
                ];
            })->values(),
        ];
    }

    protected function findParty($id)
    {
        return LedgerParty::where('deleted_at', '=', null)->where('id', $id)->firstOrFail();
    }

    protected function findTransaction($id)
    {
        return LedgerTransaction::where('deleted_at', '=', null)->where('id', $id)->firstOrFail();
    }

    protected function parseDay($value)
    {
        return ($value && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $value)) ? $value : null;
    }

    protected function allowedWarehouses($user)
    {
        $query = Warehouse::where('deleted_at', '=', null);

        if (!$user->is_all_warehouses) {
            $query->whereIn('id', UserWarehouse::where('user_id', $user->id)->pluck('warehouse_id')->toArray());
        }

        return $query->get(['id', 'name']);
    }

    protected function can($user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user && $user->hasRole($permission->roles);
    }

    protected function authorizePermission(Request $request, $permissionName)
    {
        if (!$this->can($request->user('api'), $permissionName)) {
            abort(403, 'You are not allowed to do this.');
        }
    }
}
