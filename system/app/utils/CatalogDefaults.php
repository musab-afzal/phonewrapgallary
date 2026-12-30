<?php

namespace App\utils;

use App\Models\Category;
use App\Models\Product;
use App\Models\Unit;

/**
 * Records the shop needs but nobody should have to create by hand:
 * a default unit and category (used by the product import) and the hidden
 * product that carries custom / free-text items typed in at the POS.
 */
class CatalogDefaults
{
    const CUSTOM_ITEM_CODE = 'CUSTOM-ITEM';

    /** The default unit ("Piece"), created the first time it is needed. */
    public static function unit()
    {
        $unit = Unit::where('deleted_at', '=', null)
            ->where(function ($query) {
                $query->whereIn('ShortName', ['pc', 'pcs', 'PC', 'Pcs'])
                    ->orWhereIn('name', ['Piece', 'Pieces', 'piece']);
            })
            ->orderBy('id')
            ->first();

        if (!$unit) {
            $unit = Unit::create([
                'name' => 'Piece',
                'ShortName' => 'pc',
                'base_unit' => null,
                'operator' => '*',
                'operator_value' => 1,
            ]);
        }

        return $unit;
    }

    /** Find a unit by its name or short name (case-insensitive). */
    public static function findUnit($name)
    {
        $name = trim((string) $name);
        if ($name === '') {
            return null;
        }

        return Unit::where('deleted_at', '=', null)
            ->where(function ($query) use ($name) {
                $query->where('ShortName', $name)->orWhere('name', $name);
            })
            ->orderBy('id')
            ->first();
    }

    /** Find a category by name, or create it. Empty name gives the "General" category. */
    public static function category($name = null)
    {
        $name = trim((string) $name);
        if ($name === '') {
            $name = 'General';
        }

        $category = Category::where('deleted_at', '=', null)->where('name', $name)->orderBy('id')->first();

        if (!$category) {
            $category = Category::create([
                'code' => strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $name), 0, 6)) . '-' . random_int(100, 999),
                'name' => $name,
            ]);
        }

        return $category;
    }

    /**
     * Hidden service product behind every custom item sold at the POS.
     * The typed name is kept on the sale line (sale_details.custom_name); this
     * product only satisfies the product_id link, so no stock is ever moved.
     */
    public static function customItemProduct()
    {
        $product = Product::where('deleted_at', '=', null)->where('code', self::CUSTOM_ITEM_CODE)->first();

        if (!$product) {
            $product = new Product;
            $product->type = 'is_service';
            $product->code = self::CUSTOM_ITEM_CODE;
            $product->Type_barcode = 'CODE128';
            $product->name = 'Custom Item';
            $product->cost = 0;
            $product->price = 0;
            $product->category_id = self::category()->id;
            $product->TaxNet = 0;
            $product->tax_method = '1';
            $product->image = 'no-image.png';
            $product->note = 'System product used for custom items added at the POS. Do not delete.';
            $product->stock_alert = 0;
            $product->is_variant = 0;
            $product->is_imei = 0;
            $product->not_selling = 1;
            $product->is_active = 1;
            $product->save();
        }

        return $product;
    }
}
