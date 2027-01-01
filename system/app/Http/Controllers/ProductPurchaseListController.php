<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductPurchaseListRequest;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductPurchaseList;
use App\Models\ProductPurchaseListItem;
use App\Models\Provider;
use App\Models\Setting;
use App\Models\User;
use App\utils\helpers;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use PDF;

class ProductPurchaseListController extends BaseController
{
    protected $permissions = [
        'view' => 'product_purchase_lists_view',
        'create' => 'product_purchase_lists_add',
        'update' => 'product_purchase_lists_edit',
        'delete' => 'product_purchase_lists_delete',
        'print_download' => 'product_purchase_lists_print_download',
    ];

    public function bootstrap(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ProductPurchaseList::class);

        return response()->json([
            'suppliers' => $this->supplierOptions(),
            'permissions' => $this->permissionMap($request->user('api')),
        ]);
    }

    public function index(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', ProductPurchaseList::class);

        $perPage = max(1, min((int) $request->get('limit', 10), 50));
        $page = max((int) $request->get('page', 1), 1);
        $offset = ($page * $perPage) - $perPage;
        $sortField = $this->safeSort($request->get('SortField', 'id'), ['id', 'list_number', 'list_date', 'title', 'status']);
        $sortType = strtolower($request->get('SortType', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = ProductPurchaseList::with([
            'provider:id,name,phone,email,adresse',
            'creator:id,firstname,lastname,username',
            'items:id,product_purchase_list_id,quantity',
        ])->where('product_purchase_lists.deleted_at', null);

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('list_number', 'LIKE', "%{$search}%")
                    ->orWhere('title', 'LIKE', "%{$search}%")
                    ->orWhere('notes', 'LIKE', "%{$search}%")
                    ->orWhereHas('provider', function ($supplierQuery) use ($search) {
                        $supplierQuery->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('phone', 'LIKE', "%{$search}%");
                    })
                    ->orWhereHas('items', function ($itemQuery) use ($search) {
                        $itemQuery->where('product_name', 'LIKE', "%{$search}%")
                            ->orWhere('category_name', 'LIKE', "%{$search}%")
                            ->orWhere('color_name', 'LIKE', "%{$search}%")
                            ->orWhere('notes', 'LIKE', "%{$search}%");
                    });
            });
        }

        $totalRows = $query->count();
        $lists = $query->orderBy($sortField, $sortType)
            ->offset($offset)
            ->limit($perPage)
            ->get();

        return response()->json([
            'lists' => $lists->map(function ($list) {
                return $this->formatListRow($list);
            }),
            'totalRows' => $totalRows,
        ]);
    }

    public function create(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', ProductPurchaseList::class);

        return response()->json([
            'suppliers' => $this->supplierOptions(),
            'list_number_preview' => $this->peekNextListNumber(),
        ]);
    }

    public function store(ProductPurchaseListRequest $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', ProductPurchaseList::class);

        $list = DB::transaction(function () use ($request) {
            $list = ProductPurchaseList::create([
                'list_number' => $this->nextListNumber(),
                'provider_id' => $request->get('provider_id'),
                'list_date' => $request->get('list_date'),
                'title' => $this->nullableTrim($request->get('title')),
                'notes' => trim($request->get('notes')),
                'status' => 'draft',
                'created_by' => $request->user('api')->id,
            ]);

            $this->storeItems($list, $request->get('items', []));

            return $list;
        });

        return response()->json([
            'success' => true,
            'list' => $this->formatListDetail($this->loadList($list->id)),
        ]);
    }

    public function show(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'view', ProductPurchaseList::class);

        return response()->json([
            'list' => $this->formatListDetail($this->loadList($id)),
            'permissions' => $this->permissionMap($request->user('api')),
        ]);
    }

    public function edit(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', ProductPurchaseList::class);

        return response()->json([
            'list' => $this->formatListDetail($this->loadList($id)),
            'suppliers' => $this->supplierOptions(),
        ]);
    }

    public function update(ProductPurchaseListRequest $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', ProductPurchaseList::class);

        $list = $this->loadList($id);

        DB::transaction(function () use ($request, $list) {
            $list->update([
                'provider_id' => $request->get('provider_id'),
                'list_date' => $request->get('list_date'),
                'title' => $this->nullableTrim($request->get('title')),
                'notes' => trim($request->get('notes')),
                'updated_by' => $request->user('api')->id,
            ]);

            $list->items()->delete();
            $this->storeItems($list, $request->get('items', []));
        });

        return response()->json([
            'success' => true,
            'list' => $this->formatListDetail($this->loadList($id)),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'delete', ProductPurchaseList::class);

        $list = $this->loadList($id);

        DB::transaction(function () use ($list) {
            $list->items()->delete();
            $list->delete();
        });

        return response()->json(['success' => true]);
    }

    public function duplicate(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'create', ProductPurchaseList::class);

        $source = $this->loadList($id);

        $copy = DB::transaction(function () use ($request, $source) {
            $list = ProductPurchaseList::create([
                'list_number' => $this->nextListNumber(),
                'provider_id' => $source->provider_id,
                'list_date' => Carbon::today()->toDateString(),
                'title' => $source->title ? 'Copy of '.$source->title : 'Copy of '.$source->list_number,
                'notes' => $source->notes,
                'status' => 'draft',
                'created_by' => $request->user('api')->id,
            ]);

            foreach ($source->items as $item) {
                ProductPurchaseListItem::create([
                    'product_purchase_list_id' => $list->id,
                    'product_name' => $item->product_name,
                    'category_name' => $item->category_name,
                    'quantity' => $item->quantity,
                    'color_name' => $item->color_name,
                    'notes' => $item->notes,
                    'sort_order' => $item->sort_order,
                ]);
            }

            return $list;
        });

        return response()->json([
            'success' => true,
            'list' => $this->formatListDetail($this->loadList($copy->id)),
        ]);
    }

    public function productSearch(Request $request)
    {
        $user = $request->user('api');
        if (! $this->userHasPermission($user, $this->permissions['view']) &&
            ! $this->userHasPermission($user, $this->permissions['create']) &&
            ! $this->userHasPermission($user, $this->permissions['update'])) {
            abort(403);
        }

        $search = trim((string) $request->get('search', ''));
        if ($search === '') {
            return response()->json(['products' => []]);
        }

        $limit = max(1, min((int) $request->get('limit', 10), 10));
        $exact = $search;
        $starts = $search.'%';
        $contains = '%'.$search.'%';

        $products = Product::query()
            ->leftJoin('product_variants', function ($join) {
                $join->on('product_variants.product_id', '=', 'products.id')
                    ->whereNull('product_variants.deleted_at');
            })
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->whereNull('products.deleted_at')
            ->where('products.is_active', 1)
            ->where(function ($query) use ($contains) {
                $query->where('products.name', 'LIKE', $contains)
                    ->orWhere('products.code', 'LIKE', $contains)
                    ->orWhere('product_variants.name', 'LIKE', $contains)
                    ->orWhere('product_variants.code', 'LIKE', $contains);
            })
            ->select([
                'products.id',
                'products.name',
                'products.code',
                'product_variants.id as product_variant_id',
                'product_variants.name as variant_name',
                'product_variants.code as variant_code',
                'categories.name as category_name',
            ])
            ->orderByRaw(
                "CASE
                    WHEN products.name = ? OR product_variants.name = ? OR products.code = ? OR product_variants.code = ? THEN 1
                    WHEN products.name LIKE ? OR product_variants.name LIKE ? THEN 2
                    WHEN products.name LIKE ? OR product_variants.name LIKE ? THEN 3
                    ELSE 4
                END",
                [$exact, $exact, $exact, $exact, $starts, $starts, $contains, $contains]
            )
            ->orderBy('products.name', 'asc')
            ->orderBy('product_variants.name', 'asc')
            ->limit($limit)
            ->get();

        return response()->json([
            'products' => $products->map(function ($product) {
                $name = $product->variant_name ? '['.$product->variant_name.'] '.$product->name : $product->name;

                return [
                    'id' => $product->id,
                    'product_variant_id' => $product->product_variant_id,
                    'name' => $name,
                    'base_name' => $product->name,
                    'variant_name' => $product->variant_name,
                    'code' => $product->variant_code ?: $product->code,
                    'category' => $product->category_name ?: '',
                ];
            }),
        ]);
    }

    public function pdf(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'printDownload', ProductPurchaseList::class);

        $list = $this->formatListDetail($this->loadList($id));
        $settings = Setting::where('deleted_at', null)->first();
        $helpers = new helpers();
        $symbol = $helpers->Get_Currency_Code();

        $html = view('pdf.product_purchase_list_pdf', [
            'list' => $list,
            'setting' => $settings,
            'symbol' => $symbol,
            'logo_src' => $this->logoDataUri($settings),
            'generated_by' => $this->userDisplayName($request->user('api')),
            'generated_at' => Carbon::now()->format('Y-m-d H:i'),
        ])->render();

        $pdf = PDF::loadHTML($html)->setPaper('a4', 'portrait');

        return $pdf->download('Product-Purchase-List-'.$list['list_number'].'.pdf');
    }

    public function publicPrint($id)
    {
        $list = $this->formatListDetail($this->loadList($id));
        $settings = Setting::where('deleted_at', null)->first();

        return view('print.product_purchase_list', [
            'list' => $list,
            'setting' => $settings,
            'logo_src' => $this->logoDataUri($settings),
            'generated_at' => Carbon::now()->format('Y-m-d H:i'),
        ]);
    }

    protected function supplierOptions()
    {
        return Provider::where('deleted_at', null)
            ->orderBy('name', 'asc')
            ->get(['id', 'name', 'phone', 'email', 'adresse'])
            ->map(function ($supplier) {
                return [
                    'id' => $supplier->id,
                    'name' => $supplier->name,
                    'phone' => $supplier->phone,
                    'email' => $supplier->email,
                    'adresse' => $supplier->adresse,
                ];
            });
    }

    protected function permissionMap(User $user)
    {
        $permissions = [];

        foreach ($this->permissions as $key => $name) {
            $permissions[$key] = $this->userHasPermission($user, $name);
        }

        return $permissions;
    }

    protected function userHasPermission(User $user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user->hasRole($permission->roles);
    }

    protected function loadList($id)
    {
        return ProductPurchaseList::with([
            'provider:id,name,phone,email,adresse,city,country',
            'creator:id,firstname,lastname,username',
            'updater:id,firstname,lastname,username',
            'items',
        ])->where('deleted_at', null)->findOrFail($id);
    }

    protected function formatListRow(ProductPurchaseList $list)
    {
        $totalQuantity = $list->items->sum('quantity');

        return [
            'id' => $list->id,
            'list_number' => $list->list_number,
            'list_date' => $list->list_date,
            'supplier' => $list->provider ? $list->provider->name : null,
            'total_products' => $list->items->count(),
            'total_quantity' => (float) $totalQuantity,
            'created_by' => $this->userDisplayName($list->creator),
            'notes' => $list->notes,
            'title' => $list->title,
            'status' => $list->status,
        ];
    }

    protected function formatListDetail(ProductPurchaseList $list)
    {
        $items = $list->items->values()->map(function ($item, $index) {
            return [
                'id' => $item->id,
                'serial' => $index + 1,
                'product_name' => $item->product_name,
                'category_name' => $item->category_name,
                'quantity' => (float) $item->quantity,
                'color_name' => $item->color_name,
                'notes' => $item->notes,
                'sort_order' => $item->sort_order,
            ];
        });

        return [
            'id' => $list->id,
            'list_number' => $list->list_number,
            'provider_id' => $list->provider_id,
            'supplier' => $list->provider ? [
                'id' => $list->provider->id,
                'name' => $list->provider->name,
                'phone' => $list->provider->phone,
                'email' => $list->provider->email,
                'adresse' => $list->provider->adresse,
                'city' => $list->provider->city,
                'country' => $list->provider->country,
            ] : null,
            'list_date' => $list->list_date,
            'title' => $list->title,
            'notes' => $list->notes,
            'status' => $list->status,
            'created_by' => $this->userDisplayName($list->creator),
            'updated_by' => $this->userDisplayName($list->updater),
            'created_at' => optional($list->created_at)->format('Y-m-d H:i'),
            'updated_at' => optional($list->updated_at)->format('Y-m-d H:i'),
            'items' => $items,
            'total_products' => $items->count(),
            'total_quantity' => (float) $items->sum('quantity'),
        ];
    }

    protected function storeItems(ProductPurchaseList $list, array $items)
    {
        foreach (array_values($items) as $index => $item) {
            ProductPurchaseListItem::create([
                'product_purchase_list_id' => $list->id,
                'product_name' => trim($item['product_name']),
                'category_name' => $this->nullableTrim($item['category_name'] ?? null),
                'quantity' => $item['quantity'],
                'color_name' => $this->nullableTrim($item['color_name'] ?? null),
                'notes' => $this->nullableTrim($item['notes'] ?? null),
                'sort_order' => isset($item['sort_order']) ? (int) $item['sort_order'] : $index + 1,
            ]);
        }
    }

    protected function nextListNumber()
    {
        $lastId = DB::table('product_purchase_lists')->lockForUpdate()->max('id');

        return 'PPL-'.str_pad(((int) $lastId) + 1, 6, '0', STR_PAD_LEFT);
    }

    protected function peekNextListNumber()
    {
        $lastId = DB::table('product_purchase_lists')->max('id');

        return 'PPL-'.str_pad(((int) $lastId) + 1, 6, '0', STR_PAD_LEFT);
    }

    protected function logoDataUri($settings)
    {
        if (! $settings || ! $settings->logo) {
            return null;
        }

        $logoPath = public_path('images/'.$settings->logo);
        if (! file_exists($logoPath)) {
            return null;
        }

        $extension = strtolower(pathinfo($logoPath, PATHINFO_EXTENSION));
        $mime = $extension === 'jpg' ? 'jpeg' : $extension;

        return 'data:image/'.$mime.';base64,'.base64_encode(file_get_contents($logoPath));
    }

    protected function safeSort($field, array $allowed)
    {
        return in_array($field, $allowed, true) ? $field : 'id';
    }

    protected function nullableTrim($value)
    {
        $value = is_string($value) ? trim($value) : $value;

        return $value === '' ? null : $value;
    }

    protected function userDisplayName($user)
    {
        if (! $user) {
            return '-';
        }

        $name = trim(($user->firstname ?? '').' '.($user->lastname ?? ''));

        return $name !== '' ? $name : ($user->username ?? '-');
    }
}
