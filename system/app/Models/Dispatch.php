<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class Dispatch extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'order';

    protected $dates = ['deleted_at'];

    const STATUSES = ['pending', 'packed', 'handed_to_courier', 'in_transit', 'delivered', 'failed', 'returned'];

    protected $fillable = [
        'manual_order_id', 'dispatch_number', 'courier_name', 'courier_service', 'tracking_number',
        'dispatch_date', 'expected_delivery_date', 'parcel_count', 'package_weight', 'shipping_charges',
        'cod_amount', 'dispatch_status', 'receiver_name', 'receiver_phone', 'dispatch_notes', 'dispatched_by',
    ];

    protected $casts = [
        'manual_order_id' => 'integer',
        'dispatched_by' => 'integer',
        'parcel_count' => 'integer',
        'package_weight' => 'float',
        'shipping_charges' => 'float',
        'cod_amount' => 'float',
    ];

    public function order()
    {
        return $this->belongsTo(ManualOrder::class, 'manual_order_id');
    }

    public function dispatcher()
    {
        return $this->belongsTo(User::class, 'dispatched_by');
    }

    public function proofs()
    {
        return $this->hasMany(DispatchProof::class);
    }
}
