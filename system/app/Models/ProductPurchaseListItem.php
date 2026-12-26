<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class ProductPurchaseListItem extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'purchaseList';

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'product_purchase_list_id', 'product_name', 'category_name', 'quantity',
        'color_name', 'notes', 'sort_order',
    ];

    protected $casts = [
        'product_purchase_list_id' => 'integer',
        'quantity' => 'float',
        'sort_order' => 'integer',
    ];

    public function purchaseList()
    {
        return $this->belongsTo(ProductPurchaseList::class, 'product_purchase_list_id');
    }
}
