<?php

namespace App\Http\Controllers;
use App\Models\User;
use App\Models\UserWarehouse;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\product_warehouse;
use App\Models\Unit;
use App\Models\Warehouse;
use App\utils\helpers;
use Carbon\Carbon;
use DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Pagination\Paginator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use \Gumlet\ImageResize;

class ProductsController extends BaseController
{
    private function ownedProductIds()
    {
        return Product::where('user_id', auth()->id())->pluck('id')->toArray();
    }

    private function productWarehouseQuery()
    {
        return product_warehouse::whereHas('product', function ($query) {
            $query->where('products.user_id', auth()->id());
        });
    }

    private function barcodeProductItem($product_warehouse)
    {
        if ($product_warehouse->product_variant_id) {
            $item['product_variant_id'] = $product_warehouse->product_variant_id;
            $item['code'] = $product_warehouse['productVariant']->code;
            $item['Variant'] = '['.$product_warehouse['productVariant']->name . ']' . $product_warehouse['product']->name;
            $item['name'] = '['.$product_warehouse['productVariant']->name . ']' . $product_warehouse['product']->name;
            $item['barcode'] = $product_warehouse['productVariant']->code;
            $product_price = $product_warehouse['productVariant']->price;
        } else {
            $item['product_variant_id'] = null;
            $item['Variant'] = null;
            $item['code'] = $product_warehouse['product']->code;
            $item['name'] = $product_warehouse['product']->name;
            $item['barcode'] = $product_warehouse['product']->code;
            $product_price = $product_warehouse['product']->price;
        }

        $item['id'] = $product_warehouse->product_id;
        $item['product_type'] = $product_warehouse['product']->type;
        $item['Type_barcode'] = $product_warehouse['product']->Type_barcode;

        if ($product_warehouse['product']['unitSale']) {
            if ($product_warehouse['product']['unitSale']->operator == '/') {
                $item['qte_sale'] = $product_warehouse->qte * $product_warehouse['product']['unitSale']->operator_value;
                $price = $product_price / $product_warehouse['product']['unitSale']->operator_value;
            } else {
                $item['qte_sale'] = $product_warehouse->qte / $product_warehouse['product']['unitSale']->operator_value;
                $price = $product_price * $product_warehouse['product']['unitSale']->operator_value;
            }
        } else {
            $item['qte_sale'] = $product_warehouse['product']->type != 'is_service' ? $product_warehouse->qte : '---';
            $price = $product_price;
        }

        $item['qte'] = $product_warehouse['product']->type != 'is_service' ? $product_warehouse->qte : '---';
        $item['unitSale'] = $product_warehouse['product']['unitSale'] ? $product_warehouse['product']['unitSale']->ShortName : '';

        if ($product_warehouse['product']->TaxNet !== 0.0) {
            if ($product_warehouse['product']->tax_method == '1') {
                $tax_price = $price * $product_warehouse['product']->TaxNet / 100;
                $item['Net_price'] = $price + $tax_price;
            } else {
                $item['Net_price'] = $price;
            }
        } else {
            $item['Net_price'] = $price;
        }

        return $item;
    }

    private function warehouseProductItem($product_warehouse)
    {
        $product = $product_warehouse['product'];
        $product_variant = $product_warehouse['productVariant'];

        if ($product_warehouse->product_variant_id && $product_variant) {
            $item['product_variant_id'] = $product_warehouse->product_variant_id;
            $item['code'] = $product_variant->code;
            $item['Variant'] = '['.$product_variant->name . ']' . $product->name;
            $item['name'] = '['.$product_variant->name . ']' . $product->name;
            $item['barcode'] = $product_variant->code;
            $product_price = $product_variant->price;
            $product_cost = $product_variant->cost;
        } else {
            $item['product_variant_id'] = null;
            $item['Variant'] = null;
            $item['code'] = $product->code;
            $item['name'] = $product->name;
            $item['barcode'] = $product->code;
            $product_price = $product->price;
            $product_cost = $product->cost;
        }

        $item['id'] = $product_warehouse->product_id;
        $item['product_type'] = $product->type;
        $item['category'] = ($product->category_id && $product['category']) ? $product['category']->name : '';
        $item['Type_barcode'] = $product->Type_barcode;
        $firstimage = explode(',', (string) $product->image);
        $item['image'] = $firstimage[0];

        if ($product['unitSale']) {
            if ($product['unitSale']->operator == '/') {
                $item['qte_sale'] = $product_warehouse->qte * $product['unitSale']->operator_value;
                $price = $product_price / $product['unitSale']->operator_value;
            } else {
                $item['qte_sale'] = $product_warehouse->qte / $product['unitSale']->operator_value;
                $price = $product_price * $product['unitSale']->operator_value;
            }
        } else {
            $item['qte_sale'] = $product->type != 'is_service' ? $product_warehouse->qte : '---';
            $price = $product_price;
        }

        if ($product['unitPurchase']) {
            if ($product['unitPurchase']->operator == '/') {
                $item['qte_purchase'] = round($product_warehouse->qte * $product['unitPurchase']->operator_value, 5);
                $purchase_price = $product_cost / $product['unitPurchase']->operator_value;
            } else {
                $item['qte_purchase'] = round($product_warehouse->qte / $product['unitPurchase']->operator_value, 5);
                $purchase_price = $product_cost * $product['unitPurchase']->operator_value;
            }
        } else {
            $item['qte_purchase'] = $product_warehouse->qte;
            $purchase_price = $product_cost;
        }

        $item['manage_stock'] = $product_warehouse->manage_stock;
        $item['qte'] = $product->type != 'is_service' ? $product_warehouse->qte : '---';
        $item['unitSale'] = $product['unitSale'] ? $product['unitSale']->ShortName : '';
        $item['unitPurchase'] = $product['unitPurchase'] ? $product['unitPurchase']->ShortName : '';
        $item['purchase_price'] = $purchase_price;

        if ($product->TaxNet !== 0.0) {
            if ($product->tax_method == '1') {
                $tax_price = $price * $product->TaxNet / 100;
                $item['Net_price'] = $price + $tax_price;
            } else {
                $item['Net_price'] = $price;
            }
        } else {
            $item['Net_price'] = $price;
        }

        return $item;
    }

    //------------ Get ALL Products --------------\\

    public function index(request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', Product::class);
        // How many items do you want to display.
        $perPage = $request->limit;
        $pageStart = \Request::get('page', 1);
        // Start displaying items from this number;
        $offSet = ($pageStart * $perPage) - $perPage;
        $order = $request->SortField;
        $dir = $request->SortType;
        $helpers = new helpers();
        // Filter fields With Params to retrieve
        $columns = array(0 => 'name', 1 => 'category_id', 2 => 'brand_id', 3 => 'code');
        $param = array(0 => 'like', 1 => '=', 2 => '=', 3 => 'like');
        $data = array();

        $products = Product::with('unit', 'category', 'brand')
            ->where('products.user_id', auth()->id())
            ->where('products.code', '!=', \App\utils\CatalogDefaults::CUSTOM_ITEM_CODE)
            ->where('deleted_at', '=', null);

        //Multiple Filter
        $Filtred = $helpers->filter($products, $columns, $param, $request)
        // Search With Multiple Param
            ->where(function ($query) use ($request) {
                return $query->when($request->filled('search'), function ($query) use ($request) {
                    return $query->where('products.name', 'LIKE', "%{$request->search}%")
                        ->orWhere('products.code', 'LIKE', "%{$request->search}%")
                        ->orWhere(function ($query) use ($request) {
                            return $query->whereHas('category', function ($q) use ($request) {
                                $q->where('name', 'LIKE', "%{$request->search}%");
                            });
                        })
                        ->orWhere(function ($query) use ($request) {
                            return $query->whereHas('brand', function ($q) use ($request) {
                                $q->where('name', 'LIKE', "%{$request->search}%");
                            });
                        });
                });
            });
        $totalRows = $Filtred->count();
        if($perPage == "-1"){
            $perPage = $totalRows;
        }
        $products = $Filtred->offset($offSet)
            ->limit($perPage)
            ->orderBy($order, $dir)
            ->get();

        foreach ($products as $product) {
            $item['id'] = $product->id;
            $item['code'] = $product->code;
            $item['name'] = $product->name;
            $item['category'] = $product['category']->name;
            $item['brand'] = $product['brand'] ? $product['brand']->name : 'N/D';
           

            $firstimage = explode(',', $product->image);
            $item['image'] = $firstimage[0];


            if($product->type == 'is_single'){

                $item['type']  = 'Single';
                $item['cost']  = number_format($product->cost, 2, '.', ',');
                $item['price'] = number_format($product->price, 2, '.', ',');
                $item['unit'] = $product['unit']->ShortName;

              $product_warehouse_total_qty = product_warehouse::where('product_id', $product->id)
              ->where('deleted_at', '=', null)
              ->sum('qte');
             
              $item['quantity'] = $product_warehouse_total_qty .' '.$product['unit']->ShortName;

              }elseif($product->type == 'is_variant'){

                  $item['type'] = 'Variable';
                  $product_variant_data = ProductVariant::where('product_id', $product->id)
                  ->where('deleted_at', '=', null)
                  ->get();

                  $item['cost'] = '';
                  $item['price'] = '';
                  $item['unit'] = $product['unit']->ShortName;

                  foreach ($product_variant_data as $product_variant) {
                      $item['cost']  .= number_format($product_variant->cost, 2, '.', ',');
                      $item['cost']  .= '<br>';
                      $item['price'] .= number_format($product_variant->price, 2, '.', ',');
                      $item['price'] .= '<br>';
                  }

                  $product_warehouse_total_qty = product_warehouse::where('product_id', $product->id)
                  ->where('deleted_at', '=', null)
                  ->sum('qte');
                 
                  $item['quantity'] = $product_warehouse_total_qty .' '.$product['unit']->ShortName;

              }else{
                  $item['type'] = 'Service';
                  $item['cost'] = '----';
                  $item['quantity'] = '----';
                  $item['unit'] = '----';

                  $item['price'] = number_format($product->price, 2, '.', ',');
              }


            $data[] = $item;
        }

        //get warehouses assigned to user
        $user_auth = auth()->user();
        if($user_auth->is_all_warehouses){
            $warehouses = Warehouse::where('deleted_at', '=', null)->get(['id', 'name']);
        }else{
            $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->toArray();
            $warehouses = Warehouse::where('deleted_at', '=', null)->whereIn('id', $warehouses_id)->get(['id', 'name']);
        }

        $categories = Category::where('deleted_at', null)->get(['id', 'name']);
        $brands = Brand::where('deleted_at', null)->get(['id', 'name']);

        return response()->json([
            'warehouses' => $warehouses,
            'categories' => $categories,
            'brands' => $brands,
            'products' => $data,
            'totalRows' => $totalRows,
        ]);
    }

    //-------------- Store new  Product  ---------------\\

    public function store(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', Product::class);

        try {
            $userId = auth()->id();
           
            // define validation rules for product
            $productRules = [
                'code'         => [
                    'required',
                    Rule::unique('products')->where(function ($query) use ($userId) {
                        return $query->where('deleted_at', '=', null)
                            ->where('user_id', $userId);
                    }),

                    Rule::unique('product_variants')->where(function ($query) {
                        return $query->where('deleted_at', '=', null)
                            ->whereIn('product_id', $this->ownedProductIds());
                    }),
                ],
                'name'         => 'required',
                'Type_barcode' => 'required',
                'category_id'  => 'required',
                'type'         => 'required',
                'tax_method'   => 'required',
                'unit_id'      => Rule::requiredIf($request->type != 'is_service'),
                'cost'         => Rule::requiredIf($request->type == 'is_single'),
                'price'        => Rule::requiredIf($request->type != 'is_variant'),
            ];


           // if type is not is_variant, add validation for variants array
            if ($request->type == 'is_variant') {
                $productRules['variants'] = [
                    'required',
                    function ($attribute, $value, $fail) use ($request, $userId) {
                        // check if array is not empty
                        if (empty($value)) {
                            $fail('The variants array is required.');
                            return;
                        }

                        // check for duplicate codes in variants array
                        $variants = json_decode($request->variants, true);

                        if($variants){
                            foreach ($variants as $variant) {
                                if (!array_key_exists('text', $variant) || empty($variant['text'])) {
                                    $fail('Variant Name cannot be empty.');
                                    return;
                                }else if(!array_key_exists('code', $variant) || empty($variant['code'])) {
                                    $fail('Variant code cannot be empty.');
                                    return;
                                }else if(!array_key_exists('cost', $variant) || empty($variant['cost'])) {
                                    $fail('Variant cost cannot be empty.');
                                    return;
                                }else if(!array_key_exists('price', $variant) || empty($variant['price'])) {
                                    $fail('Variant price cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('The variants data is invalid.');
                            return;
                        }

                       

                        //check if variant name empty
                        $names = array_column($variants, 'text');
                        if($names){
                            foreach ($names as $name) {
                                if (empty($name)) {
                                    $fail('Variant Name cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Name cannot be empty.');
                            return;
                        }

                        //check if variant cost empty
                        $all_cost = array_column($variants, 'cost');
                        if($all_cost){
                            foreach ($all_cost as $cost) {
                                if (empty($cost)) {
                                    $fail('Variant Cost cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Cost cannot be empty.');
                            return;
                        }

                        //check if variant price empty
                        $all_price = array_column($variants, 'price');
                        if($all_price){
                            foreach ($all_price as $price) {
                                if (empty($price)) {
                                    $fail('Variant Price cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Price cannot be empty.');
                            return;
                        }

                        //check if code empty
                        $codes = array_column($variants, 'code');
                        if($codes){
                            foreach ($codes as $code) {
                                if (empty($code)) {
                                    $fail('Variant code cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant code cannot be empty.');
                            return;
                        }

                        //check if code Duplicate
                        if (count(array_unique($codes)) !== count($codes)) {
                            $fail('Duplicate codes found in variants array.');
                            return;
                        }

                        // check for duplicate codes in product_variants table
                        $duplicateCodes = ProductVariant::query()
                            ->whereIn('product_id', $this->ownedProductIds())
                            ->whereIn('code', $codes)
                            ->whereNull('deleted_at')
                            ->pluck('code')
                            ->toArray();
                        if (!empty($duplicateCodes)) {
                            $fail('This code : '.implode(', ', $duplicateCodes).' already used');
                        }

                        // check for duplicate codes in products table
                        $duplicateCodes_products = Product::query()
                            ->where('user_id', $userId)
                            ->whereIn('code', $codes)
                            ->whereNull('deleted_at')
                            ->pluck('code')
                            ->toArray();
                        if (!empty($duplicateCodes_products)) {
                            $fail('This code : '.implode(', ', $duplicateCodes_products).' already used');
                        }
                    },
                ];
            }



            // validate the request data
            $validatedData = $request->validate($productRules, [
                'code.unique'   => 'Product code already used.',
                'code.required' => 'This field is required',
            ]);


            \DB::transaction(function () use ($request) {

                //-- Create New Product
                $Product = new Product;

                //-- Field Required
                $Product->user_id      = auth()->id();
                $Product->type         = $request['type'];
                $Product->name         = $request['name'];
                $Product->code         = $request['code'];
                $Product->Type_barcode = $request['Type_barcode'];
                $Product->category_id  = $request['category_id'];
                $Product->brand_id     = $request['brand_id'];
                $Product->note         = $request['note'];
                $Product->TaxNet       = $request['TaxNet'] ? $request['TaxNet'] : 0;
                $Product->tax_method   = $request['tax_method'];


                 //-- check if type is_single
                 if($request['type'] == 'is_single'){
                    $Product->price = $request['price'];
                    $Product->cost  = $request['cost'];

                    $Product->unit_id = $request['unit_id'];
                    $Product->unit_sale_id = $request['unit_sale_id'] ? $request['unit_sale_id'] : $request['unit_id'];
                    $Product->unit_purchase_id = $request['unit_purchase_id'] ? $request['unit_purchase_id'] : $request['unit_id'];


                    $Product->stock_alert = $request['stock_alert'] ? $request['stock_alert'] : 0;

                    $manage_stock = 1;

                //-- check if type is_variant
                }elseif($request['type'] == 'is_variant'){

                    $Product->price = 0;
                    $Product->cost  = 0;

                    $Product->unit_id = $request['unit_id'];
                    $Product->unit_sale_id = $request['unit_sale_id'] ? $request['unit_sale_id'] : $request['unit_id'];
                    $Product->unit_purchase_id = $request['unit_purchase_id'] ? $request['unit_purchase_id'] : $request['unit_id'];

                    $Product->stock_alert = $request['stock_alert'] ? $request['stock_alert'] : 0;

                    $manage_stock = 1;

                //-- check if type is_service
                }else{
                    $Product->price = $request['price'];
                    $Product->cost  = 0;

                    $Product->unit_id = NULL;
                    $Product->unit_sale_id = NULL;
                    $Product->unit_purchase_id = NULL;

                    $Product->stock_alert = 0;

                    $manage_stock = 0;

                }
                
                $Product->is_variant = $request['is_variant'] == 'true' ? 1 : 0;
                $Product->is_imei = $request['is_imei'] == 'true' ? 1 : 0;
                $Product->not_selling = $request['not_selling'] == 'true' ? 1 : 0;

                if ($request['images']) {
                    $files = $request['images'];
                    $images = [];
                    foreach ($files as $file) {
                        $fileData = ImageResize::createFromString(base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $file['path'])));
                        $fileData->resize(200, 200);
                        $name = rand(11111111, 99999999) . $file['name'];
                        $path = public_path() . '/images/products/';
                        $success = file_put_contents($path . $name, $fileData);
                        $images[] = $name;
                    }
                    $filename = implode(",", $images);
                } else {
                    $filename = 'no-image.png';
                }

                $Product->image = $filename;
                $Product->save();

               // Store Variants Product
               if ($request['type'] == 'is_variant') {
                    $variants = json_decode($request->variants);

                    $Product_variants_data = [];
                    foreach ($variants as $variant) {
                        $Product_variants_data[] = [
                            'product_id' => $Product->id,
                            'name'  => $variant->text,
                            'cost'  => $variant->cost,
                            'price' => $variant->price,
                            'code'  => $variant->code,
                        ];
                    }
                    ProductVariant::insert($Product_variants_data);
                }

                //--Store Product Warehouse
                $warehouses = Warehouse::where('deleted_at', null)->pluck('id')->toArray();
                if ($warehouses) {
                    $Product_variants = ProductVariant::where('product_id', $Product->id)
                        ->where('deleted_at', null)
                        ->get();
                    $product_warehouse = [];
                    foreach ($warehouses as $warehouse) {
                        if ($request['is_variant'] == 'true') {
                            foreach ($Product_variants as $product_variant) {

                                $product_warehouse[] = [
                                    'product_id'         => $Product->id,
                                    'warehouse_id'       => $warehouse,
                                    'product_variant_id' => $product_variant->id,
                                    'manage_stock'       => $manage_stock,
                                ];
                            }
                        } else {
                            $product_warehouse[] = [
                                'product_id'   => $Product->id,
                                'warehouse_id' => $warehouse,
                                'manage_stock' => $manage_stock,
                            ];
                        }
                    }
                    product_warehouse::insert($product_warehouse);
                }

            }, 10);

            return response()->json(['success' => true]);

        } catch (ValidationException $e) {
            return response()->json([
                'status' => 422,
                'msg' => 'error',
                'errors' => $e->errors(),
            ], 422);
        }

    }

    //-------------- Update Product  ---------------\\
    //-----------------------------------------------\\

    public function update(Request $request, $id)
    {

        $this->authorizeForUser($request->user('api'), 'update', Product::class);
        try {
            $userId = auth()->id();
            
             // define validation rules for product
             $productRules = [
                'code'         => [
                    'required',

                    Rule::unique('products')->ignore($id)->where(function ($query) use ($userId) {
                        return $query->where('deleted_at', '=', null)
                            ->where('user_id', $userId);
                    }),

                    Rule::unique('product_variants')->ignore($id, 'product_id')->where(function ($query) {
                        return $query->where('deleted_at', '=', null)
                            ->whereIn('product_id', $this->ownedProductIds());
                    }),
                ],
                'name'        => 'required',
                'category_id' => 'required',
                'tax_method'  => 'required',
                'type'        => 'required',
                'unit_id'     => Rule::requiredIf($request->type != 'is_service'),
                'cost'        => Rule::requiredIf($request->type == 'is_single'),
                'price'       => Rule::requiredIf($request->type != 'is_variant'),
            ];



           // if type is not is_variant, add validation for variants array
            if ($request->type == 'is_variant') {
                $productRules['variants'] = [
                    'required',
                    function ($attribute, $value, $fail) use ($request, $id, $userId) {
                        // check if array is not empty
                        if (empty($value)) {
                            $fail('The variants array is required.');
                            return;
                        }
                        // check for duplicate codes in variants array
                        $variants = $request->variants;
                       

                        if($variants){
                            foreach ($variants as $variant) {
                                if (!array_key_exists('text', $variant) || empty($variant['text'])) {
                                    $fail('Variant Name cannot be empty.');
                                    return;
                                }else if(!array_key_exists('code', $variant) || empty($variant['code'])) {
                                    $fail('Variant code cannot be empty.');
                                    return;
                                }else if(!array_key_exists('cost', $variant) || empty($variant['cost'])) {
                                    $fail('Variant cost cannot be empty.');
                                    return;
                                }else if(!array_key_exists('price', $variant) || empty($variant['price'])) {
                                    $fail('Variant price cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('The variants data is invalid.');
                            return;
                        }

                        //check if variant name empty
                        $names = array_column($variants, 'text');
                        if($names){
                            foreach ($names as $name) {
                                if (empty($name)) {
                                    $fail('Variant Name cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Name cannot be empty.');
                            return;
                        }

                        //check if variant cost empty
                        $all_cost = array_column($variants, 'cost');
                        if($all_cost){
                            foreach ($all_cost as $cost) {
                                if (empty($cost)) {
                                    $fail('Variant Cost cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Cost cannot be empty.');
                            return;
                        }

                        //check if variant price empty
                        $all_price = array_column($variants, 'price');
                        if($all_price){
                            foreach ($all_price as $price) {
                                if (empty($price)) {
                                    $fail('Variant Price cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant Price cannot be empty.');
                            return;
                        }

                        //check if code empty
                        $codes = array_column($variants, 'code');
                        if($codes){
                            foreach ($codes as $code) {
                                if (empty($code)) {
                                    $fail('Variant code cannot be empty.');
                                    return;
                                }
                            }
                        }else{
                            $fail('Variant code cannot be empty.');
                            return;
                        }

                        //check if code Duplicate
                        if (count(array_unique($codes)) !== count($codes)) {
                            $fail('Duplicate codes found in variants array.');
                            return;
                        }

                        
                        // check for duplicate codes in product_variants table
                        $duplicateCodes = ProductVariant::query()
                            ->where(function ($query) use ($id) {
                                $query->where('product_id', '<>', $id);
                            })
                            ->whereIn('product_id', $this->ownedProductIds())
                            ->whereIn('code', $codes)
                            ->whereNull('deleted_at')
                            ->pluck('code')
                            ->toArray();
                        if (!empty($duplicateCodes)) {
                            $fail('This code : '.implode(', ', $duplicateCodes).' already used');
                        }

                        // check for duplicate codes in products table
                        $duplicateCodes_products = Product::query()
                            ->where('id', '!=', $id)
                            ->where('user_id', $userId)
                            ->whereIn('code', $codes)
                            ->whereNull('deleted_at')
                            ->pluck('code')
                            ->toArray();
                        if (!empty($duplicateCodes_products)) {
                            $fail('This code : '.implode(', ', $duplicateCodes_products).' already used');
                        }
                    },
                ];
            }



            // validate the request data
            $validatedData = $request->validate($productRules, [
                'code.unique'   => 'Product code already used.',
                'code.required' => 'This field is required',
            ]);









            \DB::transaction(function () use ($request, $id) {

                $Product = Product::where('id', $id)
                    ->where('user_id', auth()->id())
                    ->where('deleted_at', '=', null)
                    ->firstOrFail();

                //-- Update Product
                $Product->type = $request['type'];
                $Product->name = $request['name'];
                $Product->code = $request['code'];
                $Product->Type_barcode = $request['Type_barcode'];
                $Product->category_id = $request['category_id'];
                $Product->brand_id = $request['brand_id'] == 'null' ?Null: $request['brand_id'];
                $Product->TaxNet = $request['TaxNet'];
                $Product->tax_method = $request['tax_method'];
                $Product->note = $request['note'];

                 //-- check if type is_single
                 if($request['type'] == 'is_single'){
                    $Product->price = $request['price'];
                    $Product->cost  = $request['cost'];

                    $Product->unit_id = $request['unit_id'];
                    $Product->unit_sale_id = $request['unit_sale_id'] ? $request['unit_sale_id'] : $request['unit_id'];
                    $Product->unit_purchase_id = $request['unit_purchase_id'] ? $request['unit_purchase_id'] : $request['unit_id'];


                    $Product->stock_alert = $request['stock_alert'] ? $request['stock_alert'] : 0;
                    $Product->is_variant = 0;

                    $manage_stock = 1;

                //-- check if type is_variant
                }elseif($request['type'] == 'is_variant'){

                    $Product->price = 0;
                    $Product->cost  = 0;

                    $Product->unit_id = $request['unit_id'];
                    $Product->unit_sale_id = $request['unit_sale_id'] ? $request['unit_sale_id'] : $request['unit_id'];
                    $Product->unit_purchase_id = $request['unit_purchase_id'] ? $request['unit_purchase_id'] : $request['unit_id'];

                    $Product->stock_alert = $request['stock_alert'] ? $request['stock_alert'] : 0;
                    $Product->is_variant = 1;
                    $manage_stock = 1;

                //-- check if type is_service
                }else{
                    $Product->price = $request['price'];
                    $Product->cost  = 0;

                    $Product->unit_id = NULL;
                    $Product->unit_sale_id = NULL;
                    $Product->unit_purchase_id = NULL;

                    $Product->stock_alert = 0;
                    $Product->is_variant = 0;
                    $manage_stock = 0;

                }


            
                $Product->is_imei = $request['is_imei'] == 'true' ? 1 : 0;
                $Product->not_selling = $request['not_selling'] == 'true' ? 1 : 0;
                
                // Store Variants Product
                $oldVariants = ProductVariant::where('product_id', $id)
                    ->where('deleted_at', null)
                    ->get();

                $warehouses = Warehouse::where('deleted_at', null)
                    ->pluck('id')
                    ->toArray();


                if ($request['type'] == 'is_variant') {

                    if ($oldVariants->isNotEmpty()) {
                        $new_variants_id = [];
                        $var = 'id';

                        foreach ($request['variants'] as $new_id) {
                            if (array_key_exists($var, $new_id)) {
                                $new_variants_id[] = $new_id['id'];
                            } else {
                                $new_variants_id[] = 0;
                            }
                        }

                        $old_variants_id = [];
                        foreach ($oldVariants as $key => $value) {
                            $old_variants_id[] = $value->id;

                            // Delete Variant
                            if (!in_array($old_variants_id[$key], $new_variants_id)) {
                                $ProductVariant = ProductVariant::findOrFail($value->id);
                                $ProductVariant->deleted_at = Carbon::now();
                                $ProductVariant->save();

                                $ProductWarehouse = product_warehouse::where('product_variant_id', $value->id)
                                    ->update(['deleted_at' => Carbon::now()]);
                            }
                        }

                        foreach ($request['variants'] as $key => $variant) {
                            if (array_key_exists($var, $variant)) {

                                $ProductVariantDT = new ProductVariant;
                                //-- Field Required
                                $ProductVariantDT->product_id = $variant['product_id'];
                                $ProductVariantDT->name = $variant['text'];
                                $ProductVariantDT->price = $variant['price'];
                                $ProductVariantDT->cost = $variant['cost'];
                                $ProductVariantDT->code = $variant['code'];

                                $ProductVariantUP['product_id'] = $variant['product_id'];
                                $ProductVariantUP['code'] = $variant['code'];
                                $ProductVariantUP['name'] = $variant['text'];
                                $ProductVariantUP['price'] = $variant['price'];
                                $ProductVariantUP['cost'] = $variant['cost'];

                            } else {
                                $ProductVariantDT = new ProductVariant;

                                 //-- Field Required
                                 $ProductVariantDT->product_id = $id;
                                 $ProductVariantDT->code = $variant['code'];
                                 $ProductVariantDT->name = $variant['text'];
                                 $ProductVariantDT->price = $variant['price'];
                                 $ProductVariantDT->cost = $variant['cost'];

                                 $ProductVariantUP['product_id'] = $id;
                                 $ProductVariantUP['code'] = $variant['code'];
                                 $ProductVariantUP['name'] = $variant['text'];
                                 $ProductVariantUP['price'] = $variant['price'];
                                 $ProductVariantUP['cost'] = $variant['cost'];
                                 $ProductVariantUP['qty'] = 0.00;
                            }

                            if (!in_array($new_variants_id[$key], $old_variants_id)) {
                                $ProductVariantDT->save();

                                //--Store Product warehouse
                                if ($warehouses) {
                                    $product_warehouse= [];
                                    foreach ($warehouses as $warehouse) {

                                        $product_warehouse[] = [
                                            'product_id'         => $id,
                                            'warehouse_id'       => $warehouse,
                                            'product_variant_id' => $ProductVariantDT->id,
                                            'manage_stock'       => $manage_stock,
                                        ];

                                    }
                                    product_warehouse::insert($product_warehouse);
                                }
                            } else {
                                ProductVariant::where('id', $variant['id'])->update($ProductVariantUP);
                            }
                        }

                    } else {
                        $ProducttWarehouse = product_warehouse::where('product_id', $id)
                            ->update([
                                'deleted_at' => Carbon::now(),
                            ]);

                        foreach ($request['variants'] as $variant) {
                            $product_warehouse_DT = [];
                            $ProductVarDT = new ProductVariant;

                           //-- Field Required
                           $ProductVarDT->product_id = $id;
                           $ProductVarDT->code = $variant['code'];
                           $ProductVarDT->name = $variant['text'];
                           $ProductVarDT->cost = $variant['cost'];
                           $ProductVarDT->price = $variant['price'];
                           $ProductVarDT->save();


                            //-- Store Product warehouse
                            if ($warehouses) {
                                foreach ($warehouses as $warehouse) {

                                    $product_warehouse_DT[] = [
                                        'product_id'         => $id,
                                        'warehouse_id'       => $warehouse,
                                        'product_variant_id' => $ProductVarDT->id,
                                        'manage_stock'       => $manage_stock,
                                    ];
                                }

                                product_warehouse::insert($product_warehouse_DT);
                            }
                        }

                    }
                } else {
                    if ($oldVariants->isNotEmpty()) {
                        foreach ($oldVariants as $old_var) {
                            $var_old = ProductVariant::where('product_id', $old_var['product_id'])
                                ->where('deleted_at', null)
                                ->first();
                            $var_old->deleted_at = Carbon::now();
                            $var_old->save();

                            $ProducttWarehouse = product_warehouse::where('product_variant_id', $old_var['id'])
                                ->update([
                                    'deleted_at' => Carbon::now(),
                                ]);
                        }

                        if ($warehouses) {
                            foreach ($warehouses as $warehouse) {

                                $product_warehouse[] = [
                                    'product_id'         => $id,
                                    'warehouse_id'       => $warehouse,
                                    'product_variant_id' => null,
                                    'manage_stock'       => $manage_stock,
                                ];

                            }
                            product_warehouse::insert($product_warehouse);
                        }
                    }
                }

                if ($request['images'] === null) {

                    if ($Product->image !== null) {
                        foreach (explode(',', $Product->image) as $img) {
                            $pathIMG = public_path() . '/images/products/' . $img;
                            if (file_exists($pathIMG)) {
                                if ($img != 'no-image.png') {
                                    @unlink($pathIMG);
                                }
                            }
                        }
                    }
                    $filename = 'no-image.png';
                } else {
                    if ($Product->image !== null) {
                        foreach (explode(',', $Product->image) as $img) {
                            $pathIMG = public_path() . '/images/products/' . $img;
                            if (file_exists($pathIMG)) {
                                if ($img != 'no-image.png') {
                                    @unlink($pathIMG);
                                }
                            }
                        }
                    }
                    $files = $request['images'];
                    $images = [];
                    foreach ($files as $file) {
                        $fileData = ImageResize::createFromString(base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $file['path'])));
                        $fileData->resize(200, 200);
                        $name = rand(11111111, 99999999) . $file['name'];
                        $path = public_path() . '/images/products/';
                        $success = file_put_contents($path . $name, $fileData);
                        $images[] = $name;
                    }
                    $filename = implode(",", $images);
                }

                $Product->image = $filename;
                $Product->save();

            }, 10);

            return response()->json(['success' => true]);

        } catch (ValidationException $e) {
            return response()->json([
                'status' => 422,
                'msg' => 'error',
                'errors' => $e->errors(),
            ], 422);
        }

    }

    //-------------- Remove Product  ---------------\\
    //-----------------------------------------------\\

    public function destroy(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'delete', Product::class);

        \DB::transaction(function () use ($id) {

            $Product = Product::where('user_id', auth()->id())->findOrFail($id);
            $Product->deleted_at = Carbon::now();
            $Product->save();

            foreach (explode(',', $Product->image) as $img) {
                $pathIMG = public_path() . '/images/products/' . $img;
                if (file_exists($pathIMG)) {
                    if ($img != 'no-image.png') {
                        @unlink($pathIMG);
                    }
                }
            }

            product_warehouse::where('product_id', $id)->update([
                'deleted_at' => Carbon::now(),
            ]);

            ProductVariant::where('product_id', $id)->update([
                'deleted_at' => Carbon::now(),
            ]);

        }, 10);

        return response()->json(['success' => true]);

    }

    //-------------- Delete by selection  ---------------\\

    public function delete_by_selection(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'delete', Product::class);

        \DB::transaction(function () use ($request) {
            $selectedIds = $request->selectedIds;
            foreach ($selectedIds as $product_id) {

                $Product = Product::where('user_id', auth()->id())->findOrFail($product_id);
                $Product->deleted_at = Carbon::now();
                $Product->save();

                foreach (explode(',', $Product->image) as $img) {
                    $pathIMG = public_path() . '/images/products/' . $img;
                    if (file_exists($pathIMG)) {
                        if ($img != 'no-image.png') {
                            @unlink($pathIMG);
                        }
                    }
                }

                product_warehouse::where('product_id', $product_id)->update([
                    'deleted_at' => Carbon::now(),
                ]);

                ProductVariant::where('product_id', $product_id)->update([
                    'deleted_at' => Carbon::now(),
                ]);
            }

        }, 10);

        return response()->json(['success' => true]);

    }

   
    //--------------  Show Product Details ---------------\\

    public function Get_Products_Details(Request $request, $id)
    {

        $this->authorizeForUser($request->user('api'), 'view', Product::class);

        $Product = Product::where('user_id', auth()->id())
            ->where('deleted_at', '=', null)
            ->findOrFail($id);
        //get warehouses assigned to user
        $user_auth = auth()->user();
        if($user_auth->is_all_warehouses){
            $warehouses = Warehouse::where('deleted_at', '=', null)->get(['id', 'name']);
        }else{
            $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->toArray();
            $warehouses = Warehouse::where('deleted_at', '=', null)->whereIn('id', $warehouses_id)->get(['id', 'name']);
        }

        $item['id'] = $Product->id;
        $item['type'] = $Product->type;
        $item['code'] = $Product->code;
        $item['Type_barcode'] = $Product->Type_barcode;
        $item['name'] = $Product->name;
        $item['note'] = $Product->note;
        $item['category'] = $Product['category']->name;
        $item['brand'] = $Product['brand'] ? $Product['brand']->name : 'N/D';
        $item['price'] = $Product->price;
        $item['cost'] = $Product->cost;
        $item['stock_alert'] = $Product->stock_alert;
        $item['taxe'] = $Product->TaxNet;
        $item['tax_method'] = $Product->tax_method == '1' ? 'Exclusive' : 'Inclusive';

        if($Product->type == 'is_single'){
            $item['type_name']  = 'Single';
            $item['unit'] = $Product['unit']->ShortName;

        }elseif($Product->type == 'is_variant'){
            $item['type_name'] = 'Variable';
            $item['unit'] = $Product['unit']->ShortName;

        }else{
            $item['type_name'] = 'Service';
            $item['unit'] = '----';

        }

        if ($Product->is_variant) {
            $item['is_variant'] = 'yes';
            $productsVariants = ProductVariant::where('product_id', $id)
                ->where('deleted_at', null)
                ->get();
            foreach ($productsVariants as $variant) {
                $ProductVariant['code'] = $variant->code;
                $ProductVariant['name'] = $variant->name;
                $ProductVariant['cost'] = number_format($variant->cost, 2, '.', ',');
                $ProductVariant['price'] = number_format($variant->price, 2, '.', ',');

                $item['products_variants_data'][] = $ProductVariant;

                foreach ($warehouses as $warehouse) {
                    $product_warehouse = product_warehouse::query()
                        ->where('product_id', $id)
                        ->where('deleted_at', '=', null)
                        ->where('warehouse_id', $warehouse->id)
                        ->where('product_variant_id', $variant->id)
                        ->select(DB::raw('SUM(product_warehouse.qte) AS sum'))
                        ->first();

                    $war_var['mag'] = $warehouse->name;
                    $war_var['variant'] = $variant->name;
                    $war_var['qte'] = $product_warehouse->sum;
                    $item['CountQTY_variants'][] = $war_var;
                }

            }
        } else {
            $item['is_variant'] = 'no';
            $item['CountQTY_variants'] = [];
        }

        foreach ($warehouses as $warehouse) {
            $product_warehouse_data = product_warehouse::query()
                ->where('deleted_at', '=', null)
                ->where('product_id', $id)
                ->where('warehouse_id', $warehouse->id)
                ->select(DB::raw('SUM(product_warehouse.qte) AS sum'))
                ->first();

            $war['mag'] = $warehouse->name;
            $war['qte'] = $product_warehouse_data->sum;
            $item['CountQTY'][] = $war;
        }

        if ($Product->image != '') {
            foreach (explode(',', $Product->image) as $img) {
                $item['images'][] = $img;
            }
        }

        $data[] = $item;

        return response()->json($data[0]);

    }

    //------------ Products for the purchase page (bulk picker) -----------------\\

    /**
     * Products of one warehouse, ready to be dropped into a purchase as order lines.
     * state=in_stock : products that still have stock in the warehouse
     * state=no_stock : products with nothing in stock yet (newly added ones first)
     */
    public function purchase_picker(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'create', \App\Models\Purchase::class);

        $warehouse_id = (int) $request->warehouse_id;
        $user_auth = auth()->user();
        if (!$user_auth->is_all_warehouses) {
            $allowed = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->map(function ($id) {
                return (int) $id;
            })->toArray();

            if (!in_array($warehouse_id, $allowed)) {
                abort(403);
            }
        }

        $state = $request->input('state') === 'no_stock' ? 'no_stock' : 'in_stock';
        $search = trim((string) $request->input('search', ''));
        $perPage = max(1, min((int) $request->input('limit', 10), 200));
        $page = max(1, (int) $request->input('page', 1));

        $base = $this->productWarehouseQuery()
            ->select('product_warehouse.*')
            ->join('products', 'product_warehouse.product_id', '=', 'products.id')
            ->leftJoin('product_variants', function ($join) {
                $join->on('product_warehouse.product_variant_id', '=', 'product_variants.id')
                    ->on('product_warehouse.product_id', '=', 'product_variants.product_id');
            })
            ->where('product_warehouse.warehouse_id', $warehouse_id)
            ->where('product_warehouse.deleted_at', '=', null)
            ->where('product_warehouse.manage_stock', true)
            ->where('products.deleted_at', '=', null)
            ->where('products.is_active', '=', 1)
            ->where('products.type', '!=', 'is_service')
            ->where(function ($query) {
                $query->whereNull('product_warehouse.product_variant_id')
                    ->orWhereNull('product_variants.deleted_at');
            });

        if ($request->filled('category_id')) {
            $base->where('products.category_id', (int) $request->category_id);
        }

        if ($search !== '') {
            $like = '%' . $search . '%';
            $base->where(function ($query) use ($like) {
                $query->where('products.name', 'LIKE', $like)
                    ->orWhere('products.code', 'LIKE', $like)
                    ->orWhere('product_variants.name', 'LIKE', $like)
                    ->orWhere('product_variants.code', 'LIKE', $like);
            });
        }

        $counts = [
            'in_stock' => (clone $base)->where('product_warehouse.qte', '>', 0)->count('product_warehouse.id'),
            'no_stock' => (clone $base)->where('product_warehouse.qte', '<=', 0)->count('product_warehouse.id'),
        ];

        if ($state === 'no_stock') {
            $base->where('product_warehouse.qte', '<=', 0)
                ->orderBy('products.id', 'desc')
                ->orderBy('product_warehouse.id', 'desc');
        } else {
            $base->where('product_warehouse.qte', '>', 0)
                ->orderBy('products.name', 'asc')
                ->orderBy('product_warehouse.id', 'asc');
        }

        $rows = $base->with(['product.unitPurchase', 'product.category', 'productVariant'])
            ->offset(($page - 1) * $perPage)
            ->limit($perPage)
            ->get();

        $data = [];
        foreach ($rows as $row) {
            $product = $row['product'];
            $variant = $row->product_variant_id ? $row['productVariant'] : null;
            $unit = $product['unitPurchase'];

            $base_cost = (float) ($variant ? $variant->cost : $product->cost);
            if ($unit) {
                $cost = $unit->operator == '/' ? $base_cost / $unit->operator_value : $base_cost * $unit->operator_value;
                $stock = $unit->operator == '/' ? $row->qte * $unit->operator_value : $row->qte / $unit->operator_value;
            } else {
                $cost = $base_cost;
                $stock = $row->qte;
            }

            $tax_percent = (float) $product->TaxNet;
            if ($tax_percent != 0 && $product->tax_method == '1') {
                $net_cost = $cost;
                $tax_cost = $cost * $tax_percent / 100;
            } elseif ($tax_percent != 0) {
                $net_cost = $cost / (($tax_percent / 100) + 1);
                $tax_cost = $cost - $net_cost;
            } else {
                $net_cost = $cost;
                $tax_cost = 0;
            }

            $image = explode(',', (string) $product->image);

            $data[] = [
                'key' => $row->product_id . '-' . ($row->product_variant_id ?: 0),
                'product_id' => $row->product_id,
                'product_variant_id' => $row->product_variant_id,
                'code' => $variant ? $variant->code : $product->code,
                'name' => $variant ? '[' . $variant->name . ']' . $product->name : $product->name,
                'category' => $product['category'] ? $product['category']->name : '',
                'image' => $image[0],
                'stock' => round($stock, 3),
                'fix_stock' => $row->qte,
                'unitPurchase' => $unit ? $unit->ShortName : '',
                'purchase_unit_id' => $unit ? $unit->id : '',
                'Unit_cost' => $cost,
                'Net_cost' => $net_cost,
                'fix_cost' => $base_cost,
                'taxe' => $tax_cost,
                'tax_method' => $product->tax_method,
                'tax_percent' => $tax_percent,
                'is_imei' => $product->is_imei,
            ];
        }

        $total = $counts[$state];
        $response = [
            'products' => $data,
            'counts' => $counts,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $perPage)),
            ],
        ];

        if ($request->boolean('with_categories')) {
            $response['categories'] = Category::where('deleted_at', '=', null)->orderBy('name')->get(['id', 'name']);
        }

        return response()->json($response);
    }

    //------------ Get products By Warehouse -----------------\\

    public function Products_by_Warehouse(request $request, $id)
    {
        $user_auth = auth()->user();
        if (!$user_auth->is_all_warehouses) {
            $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->map(function ($warehouse_id) {
                return (int) $warehouse_id;
            })->toArray();

            if (!in_array((int) $id, $warehouses_id)) {
                abort(403);
            }
        }

        $search = trim((string) $request->input('search', ''));
        $with_pagination = $request->boolean('with_pagination');
        $perPage = max(1, min((int) $request->input('limit', 10), 20));
        $pageStart = max(1, (int) $request->input('page', 1));
        $offSet = ($pageStart * $perPage) - $perPage;

        $product_warehouse_data = $this->productWarehouseQuery()
            ->select([
                'product_warehouse.id',
                'product_warehouse.product_id',
                'product_warehouse.warehouse_id',
                'product_warehouse.product_variant_id',
                'product_warehouse.qte',
                'product_warehouse.manage_stock',
            ])
            ->with([
                'warehouse:id,name',
                'product' => function ($query) {
                    $query->select([
                        'id',
                        'code',
                        'Type_barcode',
                        'name',
                        'cost',
                        'price',
                        'unit_sale_id',
                        'unit_purchase_id',
                        'category_id',
                        'TaxNet',
                        'tax_method',
                        'image',
                        'type',
                        'is_active',
                        'not_selling',
                        'deleted_at',
                        'user_id',
                    ]);
                },
                'product.unitSale:id,ShortName,operator,operator_value',
                'product.unitPurchase:id,ShortName,operator,operator_value',
                'product.category:id,name',
                'productVariant:id,product_id,name,code,cost,price,deleted_at',
            ])
            ->join('products', 'product_warehouse.product_id', '=', 'products.id')
            ->leftJoin('product_variants', function ($join) {
                $join->on('product_warehouse.product_variant_id', '=', 'product_variants.id')
                    ->on('product_warehouse.product_id', '=', 'product_variants.product_id');
            })
            ->where('product_warehouse.warehouse_id', $id)
            ->where('product_warehouse.deleted_at', '=', null)
            ->where('products.deleted_at', '=', null)
            ->where('products.is_active', '=', 1)
            ->where(function ($query) {
                $query->whereNull('product_warehouse.product_variant_id')
                    ->orWhereNull('product_variants.deleted_at');
            })
            ->where(function ($query) use ($request) {
                if ($request->is_sale == '1') {
                    return $query->where('products.not_selling', '=', 0);
                }
            })
            ->where(function ($query) use ($request) {
                if ($request->stock == '1' && $request->product_service == '1') {
                    return $query->where('product_warehouse.qte', '>', 0)->orWhere('product_warehouse.manage_stock', false);

                } elseif ($request->stock == '1' && $request->product_service == '0') {
                    return $query->where('product_warehouse.qte', '>', 0)->orWhere('product_warehouse.manage_stock', true);

                } else {
                    return $query->where('product_warehouse.manage_stock', true);
                }
            });

        if ($search !== '') {
            $search_contains = '%'.$search.'%';
            $search_starts = $search.'%';

            $product_warehouse_data->where(function ($query) use ($search_contains) {
                $query->where('products.name', 'LIKE', $search_contains)
                    ->orWhere('products.code', 'LIKE', $search_contains)
                    ->orWhere('product_variants.name', 'LIKE', $search_contains)
                    ->orWhere('product_variants.code', 'LIKE', $search_contains);
            })
            ->orderByRaw(
                "CASE
                    WHEN products.name = ? OR product_variants.name = ? OR products.code = ? OR product_variants.code = ? THEN 1
                    WHEN products.name LIKE ? OR product_variants.name LIKE ? THEN 2
                    WHEN products.name LIKE ? OR product_variants.name LIKE ? THEN 3
                    ELSE 4
                END",
                [$search, $search, $search, $search, $search_starts, $search_starts, $search_contains, $search_contains]
            );
        }

        $product_warehouse_data
            ->orderBy('products.name', 'asc')
            ->orderBy('product_variants.name', 'asc')
            ->orderBy('product_warehouse.product_id', 'asc')
            ->orderBy('product_warehouse.product_variant_id', 'asc');

        $totalRows = null;
        if ($with_pagination || $request->has('limit') || $request->has('page') || $request->has('search')) {
            $totalRows = (clone $product_warehouse_data)->count('product_warehouse.id');
            $product_warehouse_data = $product_warehouse_data
                ->offset($offSet)
                ->limit($perPage)
                ->get();
        } else {
            $product_warehouse_data = $product_warehouse_data->get();
        }

        $data = [];
        foreach ($product_warehouse_data as $product_warehouse) {
            $data[] = $this->warehouseProductItem($product_warehouse);
        }

        if ($with_pagination) {
            return response()->json([
                'products' => $data,
                'pagination' => [
                    'current_page' => $pageStart,
                    'per_page' => $perPage,
                    'total' => $totalRows,
                    'has_more' => $totalRows > ($offSet + count($data)),
                ],
            ]);
        }

        return response()->json($data);
    }

    
    public function show($id)
    {
        //
    }
    
    
    //------------ Get product By ID -----------------\\
    public function show_product_data($id , $variant_id)
    {

        $Product_data = Product::with('unit', 'category')
            ->where('id', $id)
            ->where('user_id', auth()->id())
            ->where('deleted_at', '=', null)
            ->firstOrFail();

        $data = [];
        $item['id']           = $Product_data['id'];
        $item['category']     = $Product_data['category'] ? $Product_data['category']->name : '';
        $item['image']        = $Product_data['image'];
        $item['product_type'] = $Product_data['type'];
        $item['Type_barcode'] = $Product_data['Type_barcode'];

        $item['unit_id'] = $Product_data['unit']?$Product_data['unit']->id:'';
        $item['unit']    = $Product_data['unit']?$Product_data['unit']->ShortName:'';

        $item['purchase_unit_id'] = $Product_data['unitPurchase']?$Product_data['unitPurchase']->id:'';
        $item['unitPurchase']     = $Product_data['unitPurchase']?$Product_data['unitPurchase']->ShortName:'';

        $item['sale_unit_id'] = $Product_data['unitSale']?$Product_data['unitSale']->id:'';
        $item['unitSale']     = $Product_data['unitSale']?$Product_data['unitSale']->ShortName:'';

        $item['tax_method']  = $Product_data['tax_method'];
        $item['tax_percent'] = $Product_data['TaxNet'];

        $item['is_imei']     = $Product_data['is_imei'];
        $item['not_selling'] = $Product_data['not_selling'];

        //product single
        if($Product_data['type'] == 'is_single'){
            $product_price = $Product_data['price'];
            $product_cost  = $Product_data['cost'];

            $item['code'] = $Product_data['code'];
            $item['name'] = $Product_data['name'];

        //product is_variant
        }elseif($Product_data['type'] == 'is_variant'){

            $product_variant_data = ProductVariant::where('product_id', $id)
            ->where('id', $variant_id)->first();

            $product_price = $product_variant_data['price'];
            $product_cost  = $product_variant_data['cost'];
            $item['code'] = $product_variant_data['code'];
            $item['name'] = '['.$product_variant_data['name'].']'.$Product_data['name'];

         //product is_service
        }else{

            $product_price = $Product_data['price'];
            $product_cost  = 0;

            $item['code'] = $Product_data['code'];
            $item['name'] = $Product_data['name'];
        }

       
        //check if product has Unit sale
        if ($Product_data['unitSale']) {

            if ($Product_data['unitSale']->operator == '/') {
                $price = $product_price / $Product_data['unitSale']->operator_value;

            } else {
                $price = $product_price * $Product_data['unitSale']->operator_value;
            }

        }else{
            $price = $product_price;
        }

        //check if product has Unit Purchase

        if ($Product_data['unitPurchase']) {

            if ($Product_data['unitPurchase']->operator == '/') {
                $cost = $product_cost / $Product_data['unitPurchase']->operator_value;
            } else {
                $cost = $product_cost * $Product_data['unitPurchase']->operator_value;
            }

        }else{
            $cost = 0;
        }

        $item['Unit_cost'] = $cost;
        $item['fix_cost'] = $product_cost;
        $item['Unit_price'] = $price;
        $item['fix_price'] = $product_price;

        if ($Product_data->TaxNet !== 0.0) {
            //Exclusive
            if ($Product_data['tax_method'] == '1') {
                $tax_price = $price * $Product_data['TaxNet'] / 100;
                $tax_cost = $cost * $Product_data['TaxNet'] / 100;

                $item['Total_cost'] = $cost + $tax_cost;
                $item['Total_price'] = $price + $tax_price;
                $item['Net_cost'] = $cost;
                $item['Net_price'] = $price;
                $item['tax_price'] = $tax_price;
                $item['tax_cost'] = $tax_cost;

                // Inxclusive
            } else {
                $item['Total_cost'] = $cost;
                $item['Total_price'] = $price;
                $item['Net_cost'] = $cost / (($Product_data['TaxNet'] / 100) + 1);
                $item['Net_price'] = $price / (($Product_data['TaxNet'] / 100) + 1);
                $item['tax_cost'] = $item['Total_cost'] - $item['Net_cost'];
                $item['tax_price'] = $item['Total_price'] - $item['Net_price'];
            }
        } else {
            $item['Total_cost'] = $cost;
            $item['Total_price'] = $price;
            $item['Net_cost'] = $cost;
            $item['Net_price'] = $price;
            $item['tax_price'] = 0;
            $item['tax_cost'] = 0;
        }

        $data[] = $item;

        return response()->json($data[0]);
    }

    //--------------  Product Quantity Alerts ---------------\\

    public function Products_Alert(request $request)
    {
        $this->authorizeForUser($request->user('api'), 'Stock_Alerts', Product::class);

        $product_warehouse_data = $this->productWarehouseQuery()->with('warehouse', 'product', 'productVariant')
            ->join('products', 'product_warehouse.product_id', '=', 'products.id')
            ->where('products.user_id', auth()->id())
            ->where('manage_stock', true)
            ->whereRaw('qte <= stock_alert')
            ->where(function ($query) use ($request) {
                return $query->when($request->filled('warehouse'), function ($query) use ($request) {
                    return $query->where('warehouse_id', $request->warehouse);
                });
            })->where('product_warehouse.deleted_at', null)->get();

        $data = [];

        if ($product_warehouse_data->isNotEmpty()) {

            foreach ($product_warehouse_data as $product_warehouse) {
                if ($product_warehouse->qte <= $product_warehouse['product']->stock_alert) {
                    if ($product_warehouse->product_variant_id !== null) {
                        $item['code'] = $product_warehouse['productVariant']->code ;
                        $item['name'] = '['.$product_warehouse['productVariant']->name . ']' . $product_warehouse['product']->name;
                    } else {
                        $item['code'] = $product_warehouse['product']->code;
                        $item['name'] = $product_warehouse['product']->name;
                    }
                    $item['quantity'] = $product_warehouse->qte;
                    $item['warehouse'] = $product_warehouse['warehouse']->name;
                    $item['stock_alert'] = $product_warehouse['product']->stock_alert;
                    $data[] = $item;
                }
            }
        }

        $perPage = $request->limit; // How many items do you want to display.
        $pageStart = \Request::get('page', 1);
        // Start displaying items from this number;
        $offSet = ($pageStart * $perPage) - $perPage;
        $collection = collect($data);
        // Get only the items you need using array_slice
        $data_collection = $collection->slice($offSet, $perPage)->values();

        $products = new LengthAwarePaginator($data_collection, count($data), $perPage, Paginator::resolveCurrentPage(), array('path' => Paginator::resolveCurrentPath()));
       
         //get warehouses assigned to user
         $user_auth = auth()->user();
         if($user_auth->is_all_warehouses){
             $warehouses = Warehouse::where('deleted_at', '=', null)->get(['id', 'name']);
         }else{
             $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->toArray();
             $warehouses = Warehouse::where('deleted_at', '=', null)->whereIn('id', $warehouses_id)->get(['id', 'name']);
         }
 
        return response()->json([
            'products' => $products,
            'warehouses' => $warehouses,
        ]);
    }

    //---------------- Show Form Create Product ---------------\\

    public function create(Request $request)
    {

        $this->authorizeForUser($request->user('api'), 'create', Product::class);

        $categories = Category::where('deleted_at', null)->get(['id', 'name']);
        $brands = Brand::where('deleted_at', null)->get(['id', 'name']);
        $units = Unit::where('deleted_at', null)->where('base_unit', null)->get();
        return response()->json([
            'categories' => $categories,
            'brands' => $brands,
            'units' => $units,
        ]);

    }

    //---------------- Show Elements Barcode ---------------\\

    public function Get_element_barcode(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'barcode', Product::class);

         //get warehouses assigned to user
         $user_auth = auth()->user();
         if($user_auth->is_all_warehouses){
             $warehouses = Warehouse::where('deleted_at', '=', null)->get(['id', 'name']);
         }else{
             $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->toArray();
             $warehouses = Warehouse::where('deleted_at', '=', null)->whereIn('id', $warehouses_id)->get(['id', 'name']);
         }

        $products = collect();
        $pagination = [
            'current_page' => 1,
            'per_page' => 10,
            'last_page' => 1,
            'total' => 0,
        ];

        if ($request->filled('warehouse_id')) {
            $warehouse_id = (int) $request->warehouse_id;
            $allowed_warehouse_ids = $warehouses->pluck('id')->map(function ($id) {
                return (int) $id;
            })->toArray();

            if (!in_array($warehouse_id, $allowed_warehouse_ids)) {
                abort(403);
            }

            $search = trim((string) $request->input('search', ''));

            $query = $this->productWarehouseQuery()
                ->with(['product.unitSale', 'productVariant'])
                ->where('warehouse_id', $warehouse_id)
                ->where('deleted_at', '=', null)
                ->where('manage_stock', true)
                ->whereHas('product', function ($query) {
                    $query->where('deleted_at', '=', null);
                });

            if ($search !== '') {
                $query->where(function ($query) use ($search) {
                    $query->whereHas('product', function ($query) use ($search) {
                        $query->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('code', 'LIKE', "%{$search}%");
                    })->orWhereHas('productVariant', function ($query) use ($search) {
                        $query->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('code', 'LIKE', "%{$search}%");
                    });
                });
            }

            $paginated_products = $query
                ->orderBy('product_id', 'asc')
                ->orderBy('product_variant_id', 'asc')
                ->paginate(10);

            $products = $paginated_products->getCollection()->map(function ($product_warehouse) {
                return $this->barcodeProductItem($product_warehouse);
            })->values();

            $pagination = [
                'current_page' => $paginated_products->currentPage(),
                'per_page' => $paginated_products->perPage(),
                'last_page' => $paginated_products->lastPage(),
                'total' => $paginated_products->total(),
            ];
        }

        return response()->json([
            'warehouses' => $warehouses,
            'products' => $products,
            'pagination' => $pagination,
        ]);

    }

    //---------------- Show Form Edit Product ---------------\\

    public function edit(Request $request, $id)
    {

        $this->authorizeForUser($request->user('api'), 'update', Product::class);

        $Product = Product::where('user_id', auth()->id())
            ->where('deleted_at', '=', null)
            ->findOrFail($id);

        $item['id'] = $Product->id;
        $item['type'] = $Product->type;
        $item['code'] = $Product->code;
        $item['Type_barcode'] = $Product->Type_barcode;
        $item['name'] = $Product->name;
        if ($Product->category_id) {
            if (Category::where('id', $Product->category_id)
                ->where('deleted_at', '=', null)
                ->first()) {
                $item['category_id'] = $Product->category_id;
            } else {
                $item['category_id'] = '';
            }
        } else {
            $item['category_id'] = '';
        }

        if ($Product->brand_id) {
            if (Brand::where('id', $Product->brand_id)
                ->where('deleted_at', '=', null)
                ->first()) {
                $item['brand_id'] = $Product->brand_id;
            } else {
                $item['brand_id'] = '';
            }
        } else {
            $item['brand_id'] = '';
        }

        if ($Product->unit_id) {
            if (Unit::where('id', $Product->unit_id)
                ->where('deleted_at', '=', null)
                ->first()) {
                $item['unit_id'] = $Product->unit_id;
            } else {
                $item['unit_id'] = '';
            }

            if (Unit::where('id', $Product->unit_sale_id)
                ->where('deleted_at', '=', null)
                ->first()) {
                $item['unit_sale_id'] = $Product->unit_sale_id;
            } else {
                $item['unit_sale_id'] = '';
            }

            if (Unit::where('id', $Product->unit_purchase_id)
                ->where('deleted_at', '=', null)
                ->first()) {
                $item['unit_purchase_id'] = $Product->unit_purchase_id;
            } else {
                $item['unit_purchase_id'] = '';
            }

        } else {
            $item['unit_id'] = '';
        }

        $item['tax_method'] = $Product->tax_method;
        $item['price'] = $Product->price;
        $item['cost'] = $Product->cost;
        $item['stock_alert'] = $Product->stock_alert;
        $item['TaxNet'] = $Product->TaxNet;
        $item['note'] = $Product->note ? $Product->note : '';
        $item['images'] = [];
        if ($Product->image != '' && $Product->image != 'no-image.png') {
            foreach (explode(',', $Product->image) as $img) {
                $path = public_path() . '/images/products/' . $img;
                if (file_exists($path)) {
                    $itemImg['name'] = $img;
                    $type = pathinfo($path, PATHINFO_EXTENSION);
                    $data = file_get_contents($path);
                    $itemImg['path'] = 'data:image/' . $type . ';base64,' . base64_encode($data);

                    $item['images'][] = $itemImg;
                }
            }
        } else {
            $item['images'] = [];
        }

        if ($Product->type == 'is_variant') {
            $item['is_variant'] = true;
            $productsVariants = ProductVariant::where('product_id', $id)
                ->where('deleted_at', null)
                ->get();

            $var_id = 0;
            foreach ($productsVariants as $variant) {
                $variant_item['var_id'] = $var_id += 1;
                $variant_item['id'] = $variant->id;
                $variant_item['text'] = $variant->name;
                $variant_item['code'] = $variant->code;
                $variant_item['price'] = $variant->price;
                $variant_item['cost'] = $variant->cost;
                $variant_item['product_id'] = $variant->product_id;
                $item['ProductVariant'][] = $variant_item;
            }
        } else {
            $item['is_variant'] = false;
            $item['ProductVariant'] = [];
        }

        $item['is_imei'] = $Product->is_imei?true:false;
        $item['not_selling'] = $Product->not_selling?true:false;

        $data = $item;
        $categories = Category::where('deleted_at', null)->get(['id', 'name']);
        $brands = Brand::where('deleted_at', null)->get(['id', 'name']);

        $product_units = Unit::where('id', $Product->unit_id)
                              ->orWhere('base_unit', $Product->unit_id)
                              ->where('deleted_at', null)
                              ->get();

      
        $units = Unit::where('deleted_at', null)
            ->where('base_unit', null)
            ->get();

        return response()->json([
            'product' => $data,
            'categories' => $categories,
            'brands' => $brands,
            'units' => $units,
            'units_sub' => $product_units,
        ]);

    }

    // import Products (Excel .xlsx / .xls or .csv)
    //
    // - Only the "name" column is required. Column titles are matched loosely
    //   ("Product Name", "Sale Price", "SKU"... are all understood).
    // - A missing code is generated. A missing category goes to "General".
    // - A missing unit gets the default unit (Piece), which is created if the shop has none.
    // - A code that already exists updates that product instead of failing
    //   (unless update_existing = 0, then the row is skipped).
    // - Optional "stock" column: opening quantity for NEW products in the chosen warehouse.
    public function import_products(Request $request)
    {
        // same permission that shows the "Import products" button
        $import_permission = \App\Models\Permission::where('name', 'product_import')->first();
        if (!$import_permission || !$request->user('api')->hasRole($import_permission->roles)) {
            abort(403);
        }

        $file_upload = $request->file('products');
        if (!$file_upload || !$file_upload->isValid()) {
            return response()->json(['status' => false, 'msg' => 'Please choose a file to import.']);
        }

        $ext = strtolower(pathinfo($file_upload->getClientOriginalName(), PATHINFO_EXTENSION));
        $readers = ['xlsx' => 'Xlsx', 'xls' => 'Xls', 'csv' => 'Csv'];
        if (!isset($readers[$ext])) {
            return response()->json([
                'status' => false,
                'msg' => 'File must be an Excel file (.xlsx, .xls) or a .csv file.',
            ]);
        }

        @set_time_limit(300);

        try {
            $reader = \PhpOffice\PhpSpreadsheet\IOFactory::createReader($readers[$ext]);
            $reader->setReadDataOnly(true);
            $rows = $reader->load($file_upload->getRealPath())->getActiveSheet()->toArray(null, true, false, false);
        } catch (\Throwable $e) {
            return response()->json(['status' => false, 'msg' => 'Could not read the file: ' . $e->getMessage()]);
        }

        // ---- header row -> known fields
        $aliases = [
            'name' => ['name', 'product', 'productname', 'item', 'itemname', 'title', 'description'],
            'code' => ['code', 'sku', 'barcode', 'productcode', 'itemcode'],
            'category' => ['category', 'categoryname', 'cat'],
            'brand' => ['brand', 'brandname', 'company'],
            'unit' => ['unit', 'unitname', 'uom'],
            'cost' => ['cost', 'costprice', 'purchaseprice', 'buyingprice', 'buyprice'],
            'price' => ['price', 'saleprice', 'sellingprice', 'retailprice', 'sellprice', 'rate'],
            'stock_alert' => ['stockalert', 'alert', 'alertquantity', 'minstock', 'reorderlevel'],
            'stock' => ['stock', 'quantity', 'qty', 'openingstock', 'openingqty', 'instock'],
            'note' => ['note', 'notes', 'details', 'remarks'],
        ];

        $header = array_shift($rows) ?: [];
        $map = [];
        foreach ($header as $index => $title) {
            $key = preg_replace('/[^a-z0-9]/', '', strtolower((string) $title));
            foreach ($aliases as $field => $names) {
                if (!isset($map[$field]) && in_array($key, $names, true)) {
                    $map[$field] = $index;
                }
            }
        }

        if (!isset($map['name'])) {
            return response()->json([
                'status' => false,
                'msg' => 'The first row must contain the column titles, and one of them must be "name".',
            ]);
        }

        if (count($rows) > 5000) {
            return response()->json(['status' => false, 'msg' => 'Too many rows. Import at most 5000 products per file.']);
        }

        $userId = auth()->id();
        $update_existing = $request->input('update_existing', '1') != '0';
        $warehouses = Warehouse::where('deleted_at', null)->pluck('id')->toArray();
        $stock_warehouse = in_array((int) $request->warehouse_id, $warehouses) ? (int) $request->warehouse_id : (count($warehouses) ? $warehouses[0] : null);

        $cell = function ($row, $field) use ($map) {
            if (!isset($map[$field]) || !array_key_exists($map[$field], $row)) {
                return '';
            }
            return trim((string) $row[$map[$field]]);
        };
        $number = function ($value) {
            $value = str_replace([',', ' '], '', (string) $value);
            return is_numeric($value) ? (float) $value : null;
        };

        $created = 0;
        $updated = 0;
        $skipped = 0;
        $errors = [];
        $units = [];
        $categories = [];
        $brands = [];

        try {
            \DB::transaction(function () use (
                $rows, $cell, $number, $userId, $update_existing, $warehouses, $stock_warehouse,
                &$created, &$updated, &$skipped, &$errors, &$units, &$categories, &$brands
            ) {
                foreach ($rows as $index => $row) {
                    $line = $index + 2; // row number as seen in Excel

                    // ignore blank lines
                    if (!is_array($row) || trim(implode('', array_map('strval', $row))) === '') {
                        continue;
                    }

                    $name = $cell($row, 'name');
                    $code = $cell($row, 'code');
                    // Excel turns long numeric codes into floats like 1.2345678E+7
                    if ($code !== '' && is_numeric($code) && stripos($code, 'e') !== false) {
                        $code = number_format((float) $code, 0, '', '');
                    }

                    $existing = $code === '' ? null : Product::where('code', $code)
                        ->where('user_id', $userId)
                        ->where('deleted_at', null)
                        ->first();

                    // no code in the file: a product with exactly this name counts as the same product,
                    // so importing the same sheet twice does not create duplicates
                    if (!$existing && $code === '' && $name !== '') {
                        $existing = Product::where('name', $name)
                            ->where('user_id', $userId)
                            ->where('deleted_at', null)
                            ->orderBy('id')
                            ->first();
                    }

                    if ($existing && !$update_existing) {
                        $skipped++;
                        continue;
                    }

                    if (!$existing && $name === '') {
                        $errors[] = ['row' => $line, 'message' => 'Name is empty - row not imported.'];
                        $skipped++;
                        continue;
                    }

                    $cost = $number($cell($row, 'cost'));
                    $price = $number($cell($row, 'price'));
                    $alert = $number($cell($row, 'stock_alert'));
                    $stock = $number($cell($row, 'stock'));
                    $note = $cell($row, 'note');

                    // category
                    $category_name = $cell($row, 'category');
                    $category_id = null;
                    if ($category_name !== '' || !$existing) {
                        $cat_key = strtolower($category_name);
                        if (!isset($categories[$cat_key])) {
                            $categories[$cat_key] = \App\utils\CatalogDefaults::category($category_name)->id;
                        }
                        $category_id = $categories[$cat_key];
                    }

                    // brand (optional)
                    $brand_name = $cell($row, 'brand');
                    $brand_id = null;
                    if ($brand_name !== '' && strtoupper($brand_name) !== 'N/A') {
                        $brand_key = strtolower($brand_name);
                        if (!isset($brands[$brand_key])) {
                            $brand = Brand::where('deleted_at', null)->where('name', $brand_name)->first();
                            if (!$brand) {
                                $brand = Brand::create(['name' => $brand_name, 'image' => 'no-image.png']);
                            }
                            $brands[$brand_key] = $brand->id;
                        }
                        $brand_id = $brands[$brand_key];
                    }

                    // unit: the one named in the file, otherwise the default unit
                    $unit_name = $cell($row, 'unit');
                    $unit_key = strtolower($unit_name);
                    if (!isset($units[$unit_key])) {
                        if ($unit_name === '' || in_array($unit_key, ['pc', 'pcs', 'piece', 'pieces'])) {
                            $unit = \App\utils\CatalogDefaults::unit();
                        } else {
                            $unit = \App\utils\CatalogDefaults::findUnit($unit_name);
                            if (!$unit) {
                                $unit = Unit::create([
                                    'name' => $unit_name,
                                    'ShortName' => $unit_name,
                                    'base_unit' => null,
                                    'operator' => '*',
                                    'operator_value' => 1,
                                ]);
                            }
                        }
                        $units[$unit_key] = $unit->id;
                    }
                    $unit_id = $units[$unit_key];

                    if ($existing) {
                        // ---- update the product that already has this code
                        if ($name !== '') {
                            $existing->name = $name;
                        }
                        if ($cost !== null) {
                            $existing->cost = $cost;
                        }
                        if ($price !== null) {
                            $existing->price = $price;
                        }
                        if ($category_id) {
                            $existing->category_id = $category_id;
                        }
                        if ($brand_id) {
                            $existing->brand_id = $brand_id;
                        }
                        if ($alert !== null) {
                            $existing->stock_alert = $alert;
                        }
                        if ($note !== '') {
                            $existing->note = $note;
                        }
                        // a product that was saved without a unit gets one now;
                        // an existing unit is left alone because stock is counted in it
                        if (!$existing->unit_id && $existing->type != 'is_service') {
                            $existing->unit_id = $unit_id;
                            $existing->unit_sale_id = $unit_id;
                            $existing->unit_purchase_id = $unit_id;
                        }
                        $existing->save();
                        $Product = $existing;
                        $updated++;
                    } else {
                        // ---- new product
                        $Product = new Product;
                        $Product->user_id = $userId;
                        $Product->name = $name;
                        $Product->code = $code === '' ? $this->generate_random_code('') : $code;
                        $Product->Type_barcode = 'CODE128';
                        $Product->type = 'is_single';
                        $Product->price = $price !== null ? $price : 0;
                        $Product->cost = $cost !== null ? $cost : 0;
                        $Product->category_id = $category_id;
                        $Product->brand_id = $brand_id;
                        $Product->TaxNet = 0;
                        $Product->tax_method = 1;
                        $Product->note = $note;
                        $Product->unit_id = $unit_id;
                        $Product->unit_sale_id = $unit_id;
                        $Product->unit_purchase_id = $unit_id;
                        $Product->stock_alert = $alert !== null ? $alert : 0;
                        $Product->is_variant = 0;
                        $Product->image = 'no-image.png';
                        $Product->save();
                        $created++;
                    }

                    // one stock row per warehouse (also repairs products that miss one)
                    if (!$Product->is_variant) {
                        $have = product_warehouse::where('product_id', $Product->id)
                            ->where('deleted_at', null)
                            ->pluck('warehouse_id')
                            ->toArray();

                        foreach ($warehouses as $warehouse_id) {
                            if (in_array($warehouse_id, $have)) {
                                continue;
                            }
                            $opening = (!$existing && $stock !== null && $stock > 0 && $warehouse_id == $stock_warehouse) ? $stock : 0;
                            product_warehouse::create([
                                'product_id' => $Product->id,
                                'warehouse_id' => $warehouse_id,
                                'qte' => $opening,
                                'manage_stock' => $Product->type == 'is_service' ? 0 : 1,
                            ]);
                        }
                    }
                }
            }, 3);
        } catch (\Throwable $e) {
            return response()->json(['status' => false, 'msg' => 'Import failed, nothing was saved: ' . $e->getMessage()], 422);
        }

        return response()->json([
            'status' => true,
            'created' => $created,
            'updated' => $updated,
            'skipped' => $skipped,
            'errors' => array_slice($errors, 0, 50),
        ]);
    }

    // Generate_random_code
    public function generate_random_code($value_code)
    {
        do {
            $gen_code = substr(number_format(time() * mt_rand(), 0, '', ''), 0, 8);
        } while (Product::where('code', $gen_code)
            ->where('user_id', auth()->id())
            ->exists());

        return $gen_code;
    }


    // check_code_exist
    public function check_code_exist($code)
    {
        $check_code = Product::where('code', $code)
            ->where('user_id', auth()->id())
            ->first();
        if ($check_code) {
            return $this->generate_random_code($code);
        } else {
            return $code;
        }

    }



}
