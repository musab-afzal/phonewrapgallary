<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class ManualOrderItem extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'order';

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'manual_order_id', 'product_id', 'product_variant_id', 'product_name_snapshot',
        'product_code_snapshot', 'sku_snapshot', 'quantity', 'unit_price', 'discount_amount',
        'tax_amount', 'line_total',
    ];

    protected $casts = [
        'manual_order_id' => 'integer',
        'product_id' => 'integer',
        'product_variant_id' => 'integer',
        'quantity' => 'float',
        'unit_price' => 'float',
        'discount_amount' => 'float',
        'tax_amount' => 'float',
        'line_total' => 'float',
    ];

    public function order()
    {
        return $this->belongsTo(ManualOrder::class, 'manual_order_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function productVariant()
    {
        return $this->belongsTo(ProductVariant::class);
    }
}
