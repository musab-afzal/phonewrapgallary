<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class ProductVariant extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'product';

    protected $table = 'product_variants';

    protected $fillable = [
        'product_id', 'name', 'qty','cost','price','code','image'
    ];

    protected $casts = [
        'product_id' => 'integer',
        'qty' => 'double',
        'cost' => 'double',
        'price' => 'double',
    ];

    public function product()
    {
        return $this->belongsTo('App\Models\Product');
    }

}
