<?php

namespace App\Http\Controllers;

use App\Models\Adjustment;
use App\Models\Client;
use App\Models\Expense;
use App\Models\Product;
use App\Models\Provider;
use App\Models\Purchase;
use App\Models\PurchaseReturn;
use App\Models\Quotation;
use App\Models\Role;
use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\Transfer;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * Summary cards + chart shown at the top of list pages (<page-stats module="...">).
 *
 * Every module uses the SAME permission check and record scope as its list page,
 * so a user only ever sees totals for records they could already see in the table.
 */
class StatsController extends Controller
{
    /** Documents with a GrandTotal: module => [model, table, has payments?] */
    protected $documents = [
        'sales'            => [Sale::class, 'sales', true],
        'purchases'        => [Purchase::class, 'purchases', true],
        'quotations'       => [Quotation::class, 'quotations', false],
        'sale_returns'     => [SaleReturn::class, 'sale_returns', true],
        'purchase_returns' => [PurchaseReturn::class, 'purchase_returns', true],
    ];

    public function show(Request $request, $module)
    {
        $days = (int) $request->query('days', 30);
        if (! in_array($days, [7, 30, 90], true)) {
            $days = 30;
        }

        if (isset($this->documents[$module])) {
            [$model, $table, $hasPayments] = $this->documents[$module];
            return response()->json($this->documentStats($request, $model, $table, $hasPayments, $days));
        }

        switch ($module) {
            case 'products':
                return response()->json($this->productStats($request));
            case 'expenses':
                return response()->json($this->expenseStats($request, $days));
            case 'transfers':
                return response()->json($this->countStats($request, Transfer::class, 'transfers', $days, true));
            case 'adjustments':
                return response()->json($this->countStats($request, Adjustment::class, 'adjustments', $days, false));
            case 'customers':
                return response()->json($this->peopleStats($request, Client::class, 'clients', 'sales', 'client_id'));
            case 'suppliers':
                return response()->json($this->peopleStats($request, Provider::class, 'providers', 'purchases', 'provider_id'));
        }

        abort(404);
    }

    // ------------------------------------------------------------------

    /** Same rule as the list pages: without "record_view" you only see your own records. */
    protected function scopeToVisible($query, $table)
    {
        $role = Auth::user()->roles()->first();
        $viewAll = $role ? Role::findOrFail($role->id)->inRole('record_view') : false;

        $query->whereNull($table . '.deleted_at');
        if (! $viewAll) {
            $query->where($table . '.user_id', Auth::id());
        }
        return $query;
    }

    /** Fills every day in the range (missing days = 0) so the chart has no gaps. */
    protected function dailySeries($query, $table, $valueSql, $days)
    {
        $from = Carbon::today()->subDays($days - 1);

        $rows = (clone $query)
            ->where($table . '.date', '>=', $from->toDateString())
            ->groupBy(DB::raw("DATE($table.date)"))
            ->get([DB::raw("DATE($table.date) as d"), DB::raw("$valueSql as v")])
            ->pluck('v', 'd');

        $labels = [];
        $values = [];
        for ($i = 0; $i < $days; $i++) {
            $day = $from->copy()->addDays($i)->toDateString();
            $labels[] = $day;
            $values[] = round((float) ($rows[$day] ?? 0), 2);
        }
        return [$labels, $values];
    }

    protected function card($key, $label, $value, $format = 'number', $variant = 'primary', $icon = 'i-Bar-Chart')
    {
        return compact('key', 'label', 'value', 'format', 'variant', 'icon');
    }

    // ------------------------------------------------------------------

    protected function documentStats(Request $request, $model, $table, $hasPayments, $days)
    {
        $this->authorizeForUser($request->user('api'), 'view', $model);

        $base = $this->scopeToVisible($model::query(), $table);

        // Sales are counted net of what was returned against them: a returned bill
        // leaves "sales" and shows up under "sales returns" instead.
        $isSales = $table === 'sales';
        $amount = $isSales ? '(GrandTotal - COALESCE(returned_amount, 0))' : 'GrandTotal';
        $dueSql = $isSales
            ? 'COALESCE(SUM(GREATEST(GrandTotal - COALESCE(returned_amount, 0) - paid_amount, 0)),0)'
            : 'COALESCE(SUM(GrandTotal - paid_amount),0)';

        $totals = (clone $base)->selectRaw(
            "COUNT(*) as cnt, COALESCE(SUM($amount),0) as total"
            . ($hasPayments ? ", COALESCE(SUM(paid_amount),0) as paid, $dueSql as due" : '')
            . ($isSales ? ', COALESCE(SUM(returned_amount),0) as returned' : '')
        )->first();

        $today = (clone $base)->whereDate($table . '.date', Carbon::today())
            ->selectRaw("COALESCE(SUM($amount),0) as v")->value('v');
        $month = (clone $base)->whereBetween($table . '.date', [
            Carbon::now()->startOfMonth()->toDateString(), Carbon::now()->endOfMonth()->toDateString(),
        ])->selectRaw("COALESCE(SUM($amount),0) as v")->value('v');

        $cards = [
            $this->card('count', 'Total Records', (int) $totals->cnt, 'number', 'primary', 'i-Files'),
            $this->card('total', $isSales ? 'Net Sales' : 'Total Amount', round($totals->total, 2), 'currency', 'success', 'i-Money-2'),
        ];
        if ($hasPayments) {
            $cards[] = $this->card('paid', 'Paid', round($totals->paid, 2), 'currency', 'info', 'i-Checkout');
            $cards[] = $this->card('due', 'Due', round($totals->due, 2), 'currency', 'danger', 'i-Hour');
        }
        if ($isSales) {
            $cards[] = $this->card('returned', 'Returned', round($totals->returned, 2), 'currency', 'dark', 'i-Back');
        } else {
            $cards[] = $this->card('month', 'This Month', round($month, 2), 'currency', 'warning', 'i-Calendar-4');
        }
        $cards[] = $this->card('today', 'Today', round($today, 2), 'currency', 'secondary', 'i-Clock');

        [$labels, $amounts] = $this->dailySeries($base, $table, "SUM($amount)", $days);
        [, $counts] = $this->dailySeries($base, $table, 'COUNT(*)', $days);

        return [
            'cards' => $cards,
            'chart' => [
                'title'  => 'Last ' . $days . ' days',
                'days'   => $days,
                'labels' => $labels,
                // the chart's days are clickable: each one opens the full report of that day
                'drilldown' => 'day',
                'series' => [
                    ['name' => $isSales ? 'Net Sales' : 'Amount', 'type' => 'bar', 'data' => $amounts, 'currency' => true],
                    ['name' => 'Count', 'type' => 'line', 'data' => $counts, 'axis' => 1],
                ],
            ],
        ];
    }

    protected function productStats(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', Product::class);
        $userId = Auth::id();

        // Same scope as the products list: your own, non-deleted products.
        $products = Product::whereNull('deleted_at')->where('user_id', $userId);

        $count = (clone $products)->count();
        $services = (clone $products)->where('type', 'is_service')->count();

        // Stock rows of those products; variants use their own cost/price.
        $stock = DB::table('product_warehouse as pw')
            ->join('products as p', 'p.id', '=', 'pw.product_id')
            ->leftJoin('product_variants as pv', 'pv.id', '=', 'pw.product_variant_id')
            ->whereNull('pw.deleted_at')
            ->whereNull('p.deleted_at')
            ->where('p.user_id', $userId)
            ->selectRaw('COALESCE(SUM(pw.qte),0) as qty,
                COALESCE(SUM(pw.qte * COALESCE(pv.cost, p.cost)),0) as cost_value,
                COALESCE(SUM(pw.qte * COALESCE(pv.price, p.price)),0) as price_value')
            ->first();

        // Same rule as the dashboard "stock alert": a stock row at or below the product's alert level.
        $lowStock = DB::table('product_warehouse as pw')
            ->join('products as p', 'p.id', '=', 'pw.product_id')
            ->whereNull('pw.deleted_at')
            ->whereNull('p.deleted_at')
            ->where('p.user_id', $userId)
            ->where('p.type', '!=', 'is_service')
            ->whereRaw('pw.qte <= p.stock_alert')
            ->distinct()
            ->count('p.id');

        $byCategory = DB::table('products as p')
            ->join('categories as c', 'c.id', '=', 'p.category_id')
            ->whereNull('p.deleted_at')
            ->where('p.user_id', $userId)
            ->groupBy('c.name')
            ->orderByDesc('n')
            ->limit(10)
            ->get([DB::raw('c.name as name'), DB::raw('COUNT(*) as n')]);

        return [
            'cards' => [
                $this->card('count', 'Total Products', $count, 'number', 'primary', 'i-Library'),
                $this->card('qty', 'Units In Stock', round($stock->qty, 2), 'number', 'info', 'i-Box-Full'),
                $this->card('cost_value', 'Stock Value (Cost)', round($stock->cost_value, 2), 'currency', 'success', 'i-Money-2'),
                $this->card('price_value', 'Stock Value (Price)', round($stock->price_value, 2), 'currency', 'warning', 'i-Financial'),
                $this->card('low', 'Low Stock', $lowStock, 'number', 'danger', 'i-Danger'),
                $this->card('services', 'Services', $services, 'number', 'secondary', 'i-Gear'),
            ],
            'chart' => $byCategory->isEmpty() ? null : [
                'title'  => 'Products by Category',
                'labels' => $byCategory->pluck('name'),
                'series' => [['name' => 'Products', 'type' => 'bar', 'data' => $byCategory->pluck('n')->map('intval')]],
            ],
        ];
    }

    protected function expenseStats(Request $request, $days)
    {
        $this->authorizeForUser($request->user('api'), 'view', Expense::class);
        $base = $this->scopeToVisible(Expense::query(), 'expenses');

        $total = (clone $base)->sum('amount');
        $count = (clone $base)->count();
        $month = (clone $base)->whereBetween('expenses.date', [
            Carbon::now()->startOfMonth()->toDateString(), Carbon::now()->endOfMonth()->toDateString(),
        ])->sum('amount');
        $today = (clone $base)->whereDate('expenses.date', Carbon::today())->sum('amount');

        [$labels, $amounts] = $this->dailySeries($base, 'expenses', 'SUM(amount)', $days);

        return [
            'cards' => [
                $this->card('count', 'Total Expenses', $count, 'number', 'primary', 'i-Files'),
                $this->card('total', 'Total Amount', round($total, 2), 'currency', 'danger', 'i-Money-2'),
                $this->card('month', 'This Month', round($month, 2), 'currency', 'warning', 'i-Calendar-4'),
                $this->card('today', 'Today', round($today, 2), 'currency', 'secondary', 'i-Clock'),
            ],
            'chart' => [
                'title'  => 'Last ' . $days . ' days',
                'days'   => $days,
                'labels' => $labels,
                'series' => [['name' => 'Amount', 'type' => 'bar', 'data' => $amounts, 'currency' => true]],
            ],
        ];
    }

    protected function countStats(Request $request, $model, $table, $days, $hasTotal)
    {
        $this->authorizeForUser($request->user('api'), 'view', $model);
        $base = $this->scopeToVisible($model::query(), $table);

        $monthRange = [Carbon::now()->startOfMonth()->toDateString(), Carbon::now()->endOfMonth()->toDateString()];

        $cards = [
            $this->card('count', 'Total Records', (clone $base)->count(), 'number', 'primary', 'i-Files'),
            $this->card('month', 'This Month', (clone $base)->whereBetween($table . '.date', $monthRange)->count(), 'number', 'warning', 'i-Calendar-4'),
            $this->card('today', 'Today', (clone $base)->whereDate($table . '.date', Carbon::today())->count(), 'number', 'secondary', 'i-Clock'),
        ];
        if ($hasTotal) {
            $cards[] = $this->card('total', 'Total Value', round((clone $base)->sum('GrandTotal'), 2), 'currency', 'success', 'i-Money-2');
        }

        [$labels, $counts] = $this->dailySeries($base, $table, 'COUNT(*)', $days);

        return [
            'cards' => $cards,
            'chart' => [
                'title'  => 'Last ' . $days . ' days',
                'days'   => $days,
                'labels' => $labels,
                'series' => [['name' => 'Count', 'type' => 'bar', 'data' => $counts]],
            ],
        ];
    }

    protected function peopleStats(Request $request, $model, $table, $docTable, $fk)
    {
        $this->authorizeForUser($request->user('api'), 'view', $model);

        // Same scope as the customers / suppliers lists: all non-deleted records.
        $base = $model::whereNull('deleted_at');

        $total = (clone $base)->count();
        $newThisMonth = (clone $base)->where('created_at', '>=', Carbon::now()->startOfMonth())->count();

        // Matches the "total due" column those lists already show for each person.
        $docs = DB::table($docTable)
            ->join($table, "$table.id", '=', "$docTable.$fk")
            ->whereNull("$docTable.deleted_at")
            ->whereNull("$table.deleted_at")
            ->selectRaw('COALESCE(SUM(GrandTotal),0) as total, COALESCE(SUM(paid_amount),0) as paid')
            ->first();

        $label = $table === 'clients' ? 'Customers' : 'Suppliers';

        return [
            'cards' => [
                $this->card('count', 'Total ' . $label, $total, 'number', 'primary', 'i-Business-Mens'),
                $this->card('new', 'New This Month', $newThisMonth, 'number', 'info', 'i-Add-User'),
                $this->card('total', $table === 'clients' ? 'Total Sales' : 'Total Purchases', round($docs->total, 2), 'currency', 'success', 'i-Money-2'),
                $this->card('due', 'Total Due', round($docs->total - $docs->paid, 2), 'currency', 'danger', 'i-Hour'),
            ],
            'chart' => null,
        ];
    }
}
