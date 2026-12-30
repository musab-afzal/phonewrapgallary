<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Setting;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * Day book.
 *
 *  - index(): one line per day for a date range (sales, returns, purchases, expenses,
 *    money in / out, ledger) with totals. Every day can be opened.
 *  - show():  everything that happened on one day, document by document.
 *
 * Each figure belongs to the day its document is dated, so a return made today
 * for last week's bill is shown today.
 */
class DailyReportController extends BaseController
{
    const MAX_RANGE_DAYS = 366;

    //---------------- Date range: one line per day -----------------\\

    public function index(Request $request)
    {
        $this->authorizeReport($request);

        $to = $this->parseDate($request->input('to')) ?: Carbon::today();
        $from = $this->parseDate($request->input('from')) ?: $to->copy()->subDays(29);
        if ($from->gt($to)) {
            [$from, $to] = [$to, $from];
        }
        if ($from->diffInDays($to) >= self::MAX_RANGE_DAYS) {
            $from = $to->copy()->subDays(self::MAX_RANGE_DAYS - 1);
        }

        $warehouses = $this->allowedWarehouses($request);
        $warehouse_ids = $this->selectedWarehouseIds($request, $warehouses);

        $range = [$from->toDateString(), $to->toDateString()];
        $perDay = $this->figures($range, $warehouse_ids);

        $columns = $this->columns();
        $days = [];
        $totals = array_fill_keys($columns, 0);

        for ($day = $to->copy(); $day->gte($from); $day->subDay()) {
            $key = $day->toDateString();
            $row = ['date' => $key, 'weekday' => $day->format('D')];
            $active = false;
            foreach ($columns as $column) {
                $value = isset($perDay[$column][$key]) ? round((float) $perDay[$column][$key], 2) : 0;
                $row[$column] = $value;
                $totals[$column] += $value;
                if ($value != 0) {
                    $active = true;
                }
            }
            $row = $this->addDerived($row);
            $row['has_activity'] = $active;
            $days[] = $row;
        }

        $totals = $this->addDerived(array_map(function ($value) {
            return round($value, 2);
        }, $totals));

        return response()->json([
            'from' => $range[0],
            'to' => $range[1],
            'days' => $days,
            'totals' => $totals,
            'warehouses' => $warehouses,
            'company' => Setting::where('deleted_at', '=', null)->first(['CompanyName', 'CompanyPhone', 'CompanyAdress', 'logo']),
        ]);
    }

    //---------------- One day: every detail -----------------\\

    public function show(Request $request, $date)
    {
        $this->authorizeReport($request);

        $day = $this->parseDate($date);
        if (!$day) {
            return response()->json(['message' => 'Invalid date'], 422);
        }
        $date = $day->toDateString();

        $warehouses = $this->allowedWarehouses($request);
        $warehouse_ids = $this->selectedWarehouseIds($request, $warehouses);
        $userId = Auth::id();

        // ---- summary (same numbers as the line of this day in the range report)
        $perDay = $this->figures([$date, $date], $warehouse_ids);
        $summary = ['date' => $date];
        foreach ($this->columns() as $column) {
            $summary[$column] = isset($perDay[$column][$date]) ? round((float) $perDay[$column][$date], 2) : 0;
        }
        $summary = $this->addDerived($summary);

        // ---- sales
        $sales = DB::table('sales')
            ->leftJoin('clients', 'clients.id', '=', 'sales.client_id')
            ->leftJoin('warehouses', 'warehouses.id', '=', 'sales.warehouse_id')
            ->leftJoin('users', 'users.id', '=', 'sales.user_id')
            ->where('sales.user_id', $userId)
            ->whereNull('sales.deleted_at')
            ->whereDate('sales.date', $date)
            ->whereIn('sales.warehouse_id', $warehouse_ids)
            ->orderBy('sales.id')
            ->get([
                'sales.id', 'sales.Ref', 'sales.created_at', 'sales.is_pos', 'sales.GrandTotal', 'sales.paid_amount',
                'sales.discount', 'sales.shipping', 'sales.TaxNet', 'sales.statut', 'sales.payment_statut',
                'sales.returned_amount', 'sales.return_status',
                'clients.name as party', 'warehouses.name as warehouse', 'users.username as created_by',
            ]);

        $sale_items = $this->lines(
            'sale_details', 'sale_id', $sales->pluck('id')->all(), 'price', true
        );

        $sales = $sales->map(function ($sale) use ($sale_items) {
            return [
                'id' => $sale->id,
                'Ref' => $sale->Ref,
                'time' => $this->timeOf($sale->created_at),
                'source' => $sale->is_pos ? 'POS' : 'Sale',
                'party' => $sale->party,
                'warehouse' => $sale->warehouse,
                'created_by' => $sale->created_by,
                'total' => round((float) $sale->GrandTotal, 2),
                'paid' => round((float) $sale->paid_amount, 2),
                'due' => round(max(0, $sale->GrandTotal - $sale->returned_amount - $sale->paid_amount), 2),
                'discount' => round((float) $sale->discount, 2),
                'shipping' => round((float) $sale->shipping, 2),
                'tax' => round((float) $sale->TaxNet, 2),
                'status' => $sale->statut,
                'payment_status' => $sale->payment_statut,
                'returned_amount' => round((float) $sale->returned_amount, 2),
                'return_status' => $sale->return_status,
                'items' => isset($sale_items[$sale->id]) ? $sale_items[$sale->id] : [],
            ];
        })->values();

        // ---- sale returns
        $sale_returns = DB::table('sale_returns')
            ->leftJoin('clients', 'clients.id', '=', 'sale_returns.client_id')
            ->leftJoin('warehouses', 'warehouses.id', '=', 'sale_returns.warehouse_id')
            ->leftJoin('sales', 'sales.id', '=', 'sale_returns.sale_id')
            ->where('sale_returns.user_id', $userId)
            ->whereNull('sale_returns.deleted_at')
            ->whereDate('sale_returns.date', $date)
            ->whereIn('sale_returns.warehouse_id', $warehouse_ids)
            ->orderBy('sale_returns.id')
            ->get([
                'sale_returns.id', 'sale_returns.Ref', 'sale_returns.created_at', 'sale_returns.GrandTotal',
                'sale_returns.paid_amount', 'sale_returns.statut', 'sale_returns.payment_statut',
                'clients.name as party', 'warehouses.name as warehouse', 'sales.Ref as sale_ref', 'sales.date as sale_date',
            ]);

        $return_items = $this->lines(
            'sale_return_details', 'sale_return_id', $sale_returns->pluck('id')->all(), 'price', true
        );

        $sale_returns = $sale_returns->map(function ($return) use ($return_items) {
            return [
                'id' => $return->id,
                'Ref' => $return->Ref,
                'time' => $this->timeOf($return->created_at),
                'sale_ref' => $return->sale_ref,
                'sale_date' => $return->sale_date,
                'party' => $return->party,
                'warehouse' => $return->warehouse,
                'total' => round((float) $return->GrandTotal, 2),
                'paid' => round((float) $return->paid_amount, 2),
                'status' => $return->statut,
                'payment_status' => $return->payment_statut,
                'items' => isset($return_items[$return->id]) ? $return_items[$return->id] : [],
            ];
        })->values();

        // ---- purchases
        $purchases = DB::table('purchases')
            ->leftJoin('providers', 'providers.id', '=', 'purchases.provider_id')
            ->leftJoin('warehouses', 'warehouses.id', '=', 'purchases.warehouse_id')
            ->where('purchases.user_id', $userId)
            ->whereNull('purchases.deleted_at')
            ->whereDate('purchases.date', $date)
            ->whereIn('purchases.warehouse_id', $warehouse_ids)
            ->orderBy('purchases.id')
            ->get([
                'purchases.id', 'purchases.Ref', 'purchases.created_at', 'purchases.GrandTotal', 'purchases.paid_amount',
                'purchases.statut', 'purchases.payment_statut', 'providers.name as party', 'warehouses.name as warehouse',
            ]);

        $purchase_items = $this->lines(
            'purchase_details', 'purchase_id', $purchases->pluck('id')->all(), 'cost', false
        );

        $purchases = $purchases->map(function ($purchase) use ($purchase_items) {
            return [
                'id' => $purchase->id,
                'Ref' => $purchase->Ref,
                'time' => $this->timeOf($purchase->created_at),
                'party' => $purchase->party,
                'warehouse' => $purchase->warehouse,
                'total' => round((float) $purchase->GrandTotal, 2),
                'paid' => round((float) $purchase->paid_amount, 2),
                'due' => round(max(0, $purchase->GrandTotal - $purchase->paid_amount), 2),
                'status' => $purchase->statut,
                'payment_status' => $purchase->payment_statut,
                'items' => isset($purchase_items[$purchase->id]) ? $purchase_items[$purchase->id] : [],
            ];
        })->values();

        // ---- purchase returns
        $purchase_returns = DB::table('purchase_returns')
            ->leftJoin('providers', 'providers.id', '=', 'purchase_returns.provider_id')
            ->leftJoin('warehouses', 'warehouses.id', '=', 'purchase_returns.warehouse_id')
            ->where('purchase_returns.user_id', $userId)
            ->whereNull('purchase_returns.deleted_at')
            ->whereDate('purchase_returns.date', $date)
            ->whereIn('purchase_returns.warehouse_id', $warehouse_ids)
            ->orderBy('purchase_returns.id')
            ->get([
                'purchase_returns.id', 'purchase_returns.Ref', 'purchase_returns.created_at', 'purchase_returns.GrandTotal',
                'purchase_returns.paid_amount', 'purchase_returns.statut', 'purchase_returns.payment_statut',
                'providers.name as party', 'warehouses.name as warehouse',
            ])
            ->map(function ($return) {
                return [
                    'id' => $return->id,
                    'Ref' => $return->Ref,
                    'time' => $this->timeOf($return->created_at),
                    'party' => $return->party,
                    'warehouse' => $return->warehouse,
                    'total' => round((float) $return->GrandTotal, 2),
                    'paid' => round((float) $return->paid_amount, 2),
                    'status' => $return->statut,
                    'payment_status' => $return->payment_statut,
                ];
            })->values();

        // ---- expenses
        $expenses = DB::table('expenses')
            ->leftJoin('expense_categories', 'expense_categories.id', '=', 'expenses.expense_category_id')
            ->leftJoin('warehouses', 'warehouses.id', '=', 'expenses.warehouse_id')
            ->where('expenses.user_id', $userId)
            ->whereNull('expenses.deleted_at')
            ->whereDate('expenses.date', $date)
            ->whereIn('expenses.warehouse_id', $warehouse_ids)
            ->orderBy('expenses.id')
            ->get([
                'expenses.id', 'expenses.Ref', 'expenses.created_at', 'expenses.details', 'expenses.amount',
                'expense_categories.name as category', 'warehouses.name as warehouse',
            ])
            ->map(function ($expense) {
                return [
                    'id' => $expense->id,
                    'Ref' => $expense->Ref,
                    'time' => $this->timeOf($expense->created_at),
                    'category' => $expense->category,
                    'details' => $expense->details,
                    'warehouse' => $expense->warehouse,
                    'amount' => round((float) $expense->amount, 2),
                ];
            })->values();

        // ---- payments (money in / money out)
        $payments = collect();
        foreach ($this->paymentSources() as $source) {
            $rows = DB::table($source['table'] . ' as p')
                ->join($source['doc'] . ' as d', 'd.id', '=', 'p.' . $source['fk'])
                ->leftJoin($source['party'] . ' as party', 'party.id', '=', 'd.' . $source['party_fk'])
                ->where('p.user_id', $userId)
                ->whereNull('p.deleted_at')
                ->whereDate('p.date', $date)
                ->whereIn('d.warehouse_id', $warehouse_ids)
                ->orderBy('p.id')
                ->get(['p.id', 'p.Ref', 'p.created_at', 'p.montant', 'p.Reglement', 'p.notes', 'd.Ref as doc_ref', 'party.name as party']);

            foreach ($rows as $row) {
                $payments->push([
                    'id' => $source['table'] . '-' . $row->id,
                    'Ref' => $row->Ref,
                    'time' => $this->timeOf($row->created_at),
                    'kind' => $source['label'],
                    'direction' => $source['direction'],
                    'doc_ref' => $row->doc_ref,
                    'party' => $row->party,
                    'method' => $row->Reglement,
                    'notes' => $row->notes,
                    'amount' => round((float) $row->montant, 2),
                ]);
            }
        }

        // ---- ledger (khata)
        $ledger = DB::table('ledger_transactions as t')
            ->join('ledger_parties as party', 'party.id', '=', 't.ledger_party_id')
            ->where('t.user_id', $userId)
            ->whereNull('t.deleted_at')
            ->whereDate('t.date', $date)
            ->where(function ($query) use ($warehouse_ids) {
                $query->whereNull('t.warehouse_id')->orWhereIn('t.warehouse_id', $warehouse_ids);
            })
            ->orderBy('t.date')
            ->orderBy('t.id')
            ->get(['t.id', 't.Ref', 't.type', 't.date', 't.amount', 't.payment_method', 't.notes', 'party.name as party', 'party.id as party_id']);

        $ledger_items = [];
        if ($ledger->count()) {
            foreach (DB::table('ledger_transaction_items')->whereIn('ledger_transaction_id', $ledger->pluck('id')->all())->orderBy('id')->get() as $item) {
                $ledger_items[$item->ledger_transaction_id][] = [
                    'name' => $item->name,
                    'quantity' => (float) $item->quantity,
                    'price' => round((float) $item->price, 2),
                    'total' => round((float) $item->total, 2),
                ];
            }
        }

        $ledger = $ledger->map(function ($entry) use ($ledger_items) {
            return [
                'id' => $entry->id,
                'Ref' => $entry->Ref,
                'time' => $this->timeOf($entry->date),
                'type' => $entry->type,
                'party' => $entry->party,
                'party_id' => $entry->party_id,
                'method' => $entry->payment_method,
                'notes' => $entry->notes,
                'amount' => round((float) $entry->amount, 2),
                'items' => isset($ledger_items[$entry->id]) ? $ledger_items[$entry->id] : [],
            ];
        })->values();

        // ---- products sold on this day (all bills together)
        $products_sold = DB::table('sale_details as d')
            ->join('sales as s', 's.id', '=', 'd.sale_id')
            ->join('products as p', 'p.id', '=', 'd.product_id')
            ->leftJoin('product_variants as v', 'v.id', '=', 'd.product_variant_id')
            ->where('s.user_id', $userId)
            ->whereNull('s.deleted_at')
            ->whereDate('s.date', $date)
            ->whereIn('s.warehouse_id', $warehouse_ids)
            ->groupBy('d.product_id', 'd.product_variant_id', 'd.custom_name', 'p.name', 'p.code', 'v.name', 'v.code')
            ->orderByDesc(DB::raw('SUM(d.total)'))
            ->get([
                'p.name', 'p.code', 'v.name as variant', 'v.code as variant_code', 'd.custom_name',
                DB::raw('SUM(d.quantity) as quantity'), DB::raw('SUM(d.total) as total'),
            ])
            ->map(function ($row) {
                return [
                    'name' => $row->custom_name ?: ($row->variant ? '[' . $row->variant . ']' . $row->name : $row->name),
                    'code' => $row->custom_name ? '' : ($row->variant_code ?: $row->code),
                    'custom' => $row->custom_name ? true : false,
                    'quantity' => round((float) $row->quantity, 3),
                    'total' => round((float) $row->total, 2),
                ];
            })->values();

        return response()->json([
            'date' => $date,
            'weekday' => $day->format('l'),
            'summary' => $summary,
            'sales' => $sales,
            'sale_returns' => $sale_returns,
            'purchases' => $purchases,
            'purchase_returns' => $purchase_returns,
            'expenses' => $expenses,
            'payments' => $payments->values(),
            'ledger' => $ledger,
            'products_sold' => $products_sold,
            'warehouses' => $warehouses,
            'company' => Setting::where('deleted_at', '=', null)->first(['CompanyName', 'CompanyPhone', 'CompanyAdress', 'logo']),
        ]);
    }

    // ------------------------------------------------------------------

    /** Columns that are summed straight from the database, in display order. */
    protected function columns()
    {
        return [
            'sales_count', 'sales', 'sale_returns_count', 'sale_returns',
            'purchases_count', 'purchases', 'purchase_returns',
            'expenses',
            'received', 'refund_received', 'paid', 'refund_paid',
            'ledger_given', 'ledger_returned', 'ledger_received', 'ledger_paid',
        ];
    }

    /** Figures worked out from the summed columns. */
    protected function addDerived(array $row)
    {
        $row['net_sales'] = round($row['sales'] - $row['sale_returns'], 2);
        $row['money_in'] = round($row['received'] + $row['refund_received'] + $row['ledger_received'], 2);
        $row['money_out'] = round($row['paid'] + $row['refund_paid'] + $row['expenses'] + $row['ledger_paid'], 2);
        $row['cash_balance'] = round($row['money_in'] - $row['money_out'], 2);

        return $row;
    }

    /**
     * column => [ 'Y-m-d' => value ] for every day in the range.
     */
    protected function figures(array $range, array $warehouse_ids)
    {
        $userId = Auth::id();
        $out = [];

        $documents = [
            // table, amount column, value key, count key
            ['sales', 'GrandTotal', 'sales', 'sales_count'],
            ['sale_returns', 'GrandTotal', 'sale_returns', 'sale_returns_count'],
            ['purchases', 'GrandTotal', 'purchases', 'purchases_count'],
            ['purchase_returns', 'GrandTotal', 'purchase_returns', null],
            ['expenses', 'amount', 'expenses', null],
        ];

        foreach ($documents as [$table, $amount, $valueKey, $countKey]) {
            $rows = DB::table($table)
                ->where('user_id', $userId)
                ->whereNull('deleted_at')
                ->whereBetween(DB::raw('DATE(date)'), $range)
                ->whereIn('warehouse_id', $warehouse_ids)
                ->groupBy(DB::raw('DATE(date)'))
                ->get([DB::raw('DATE(date) as d'), DB::raw("SUM($amount) as v"), DB::raw('COUNT(*) as c')]);

            foreach ($rows as $row) {
                $out[$valueKey][$row->d] = $row->v;
                if ($countKey) {
                    $out[$countKey][$row->d] = $row->c;
                }
            }
        }

        foreach ($this->paymentSources() as $source) {
            $rows = DB::table($source['table'] . ' as p')
                ->join($source['doc'] . ' as d', 'd.id', '=', 'p.' . $source['fk'])
                ->where('p.user_id', $userId)
                ->whereNull('p.deleted_at')
                ->whereBetween(DB::raw('DATE(p.date)'), $range)
                ->whereIn('d.warehouse_id', $warehouse_ids)
                ->groupBy(DB::raw('DATE(p.date)'))
                ->get([DB::raw('DATE(p.date) as d'), DB::raw('SUM(p.montant) as v')]);

            foreach ($rows as $row) {
                $out[$source['key']][$row->d] = $row->v;
            }
        }

        $ledgerKeys = [
            'sale' => 'ledger_given',
            'return' => 'ledger_returned',
            'payment_in' => 'ledger_received',
            'payment_out' => 'ledger_paid',
        ];

        $rows = DB::table('ledger_transactions')
            ->where('user_id', $userId)
            ->whereNull('deleted_at')
            ->whereBetween(DB::raw('DATE(date)'), $range)
            ->where(function ($query) use ($warehouse_ids) {
                $query->whereNull('warehouse_id')->orWhereIn('warehouse_id', $warehouse_ids);
            })
            ->groupBy(DB::raw('DATE(date)'), 'type')
            ->get([DB::raw('DATE(date) as d'), 'type', DB::raw('SUM(amount) as v')]);

        foreach ($rows as $row) {
            if (isset($ledgerKeys[$row->type])) {
                $out[$ledgerKeys[$row->type]][$row->d] = $row->v;
            }
        }

        return $out;
    }

    /** The four payment tables and what each one means for the cash drawer. */
    protected function paymentSources()
    {
        return [
            [
                'table' => 'payment_sales', 'doc' => 'sales', 'fk' => 'sale_id',
                'party' => 'clients', 'party_fk' => 'client_id',
                'key' => 'received', 'label' => 'Sale payment', 'direction' => 'in',
            ],
            [
                'table' => 'payment_purchase_returns', 'doc' => 'purchase_returns', 'fk' => 'purchase_return_id',
                'party' => 'providers', 'party_fk' => 'provider_id',
                'key' => 'refund_received', 'label' => 'Purchase return refund', 'direction' => 'in',
            ],
            [
                'table' => 'payment_purchases', 'doc' => 'purchases', 'fk' => 'purchase_id',
                'party' => 'providers', 'party_fk' => 'provider_id',
                'key' => 'paid', 'label' => 'Purchase payment', 'direction' => 'out',
            ],
            [
                'table' => 'payment_sale_returns', 'doc' => 'sale_returns', 'fk' => 'sale_return_id',
                'party' => 'clients', 'party_fk' => 'client_id',
                'key' => 'refund_paid', 'label' => 'Sale return refund', 'direction' => 'out',
            ],
        ];
    }

    /** Item lines of several documents at once: [document id => lines]. */
    protected function lines($table, $fk, array $ids, $priceColumn, $hasCustomName)
    {
        if (!count($ids)) {
            return [];
        }

        $columns = [
            "d.$fk as doc_id", 'd.quantity', "d.$priceColumn as price", 'd.total',
            'p.name', 'p.code', 'v.name as variant', 'v.code as variant_code',
        ];
        if ($hasCustomName) {
            $columns[] = 'd.custom_name';
        }

        $rows = DB::table($table . ' as d')
            ->join('products as p', 'p.id', '=', 'd.product_id')
            ->leftJoin('product_variants as v', 'v.id', '=', 'd.product_variant_id')
            ->whereIn("d.$fk", $ids)
            ->orderBy('d.id')
            ->get($columns);

        $out = [];
        foreach ($rows as $row) {
            $custom = $hasCustomName ? $row->custom_name : null;
            $out[$row->doc_id][] = [
                'name' => $custom ?: ($row->variant ? '[' . $row->variant . ']' . $row->name : $row->name),
                'code' => $custom ? '' : ($row->variant_code ?: $row->code),
                'quantity' => (float) $row->quantity,
                'price' => round((float) $row->price, 2),
                'total' => round((float) $row->total, 2),
            ];
        }

        return $out;
    }

    protected function timeOf($value)
    {
        if (!$value) {
            return '';
        }
        try {
            return Carbon::parse($value)->format('h:i A');
        } catch (\Exception $e) {
            return '';
        }
    }

    protected function parseDate($value)
    {
        if (!$value || !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $value)) {
            return null;
        }
        try {
            return Carbon::createFromFormat('Y-m-d', $value)->startOfDay();
        } catch (\Exception $e) {
            return null;
        }
    }

    /** Warehouses the user may see (id + name). */
    protected function allowedWarehouses(Request $request)
    {
        $user = $request->user('api');
        $query = Warehouse::where('deleted_at', '=', null);

        if (!$user->is_all_warehouses) {
            $query->whereIn('id', UserWarehouse::where('user_id', $user->id)->pluck('warehouse_id')->toArray());
        }

        return $query->get(['id', 'name']);
    }

    protected function selectedWarehouseIds(Request $request, $warehouses)
    {
        $ids = $warehouses->pluck('id')->map(function ($id) {
            return (int) $id;
        })->all();

        if ($request->filled('warehouse_id') && in_array((int) $request->warehouse_id, $ids)) {
            return [(int) $request->warehouse_id];
        }

        return $ids;
    }

    protected function authorizeReport(Request $request)
    {
        $user = $request->user('api');
        $permission = Permission::where('name', 'daily_report')->first();

        if (!$user || !$permission || !$user->hasRole($permission->roles)) {
            abort(403, 'You are not allowed to view the daily report.');
        }
    }
}
