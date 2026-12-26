<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class ManualOrderActivity extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'order';

    const UPDATED_AT = null;

    protected $fillable = [
        'manual_order_id', 'action', 'description', 'causer_id',
    ];

    protected $casts = [
        'manual_order_id' => 'integer',
        'causer_id' => 'integer',
    ];

    public function order()
    {
        return $this->belongsTo(ManualOrder::class, 'manual_order_id');
    }

    public function causer()
    {
        return $this->belongsTo(User::class, 'causer_id');
    }
}
