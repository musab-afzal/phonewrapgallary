<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class SaleDetail extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'sale';

    protected $fillable = [
        'id', 'date', 'sale_id','sale_unit_id', 'quantity', 'product_id', 'total', 'product_variant_id',
        'price', 'TaxNet', 'discount', 'discount_method', 'tax_method', 'imei_number', 'custom_name',
    ];

    protected $casts = [
        'id' => 'integer',
        'total' => 'double',
        'quantity' => 'double',
        'sale_id' => 'integer',
        'sale_unit_id' => 'integer',
        'product_id' => 'integer',
        'product_variant_id' => 'integer',
        'price' => 'double',
        'TaxNet' => 'double',
        'discount' => 'double',
    ];

    public function sale()
    {
        return $this->belongsTo('App\Models\Sale');
    }

    public function product()
    {
        return $this->belongsTo('App\Models\Product');
    }

}
