<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class ManualOrder extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    const STATUSES = ['draft', 'confirmed', 'ready_to_dispatch', 'dispatched', 'delivered', 'cancelled', 'returned'];

    const PAYMENT_STATUSES = ['unpaid', 'partial', 'paid', 'cod', 'refunded'];

    const STOCK_DEDUCTING_STATUSES = ['confirmed', 'ready_to_dispatch', 'dispatched', 'delivered'];

    protected $fillable = [
        'user_id', 'order_number', 'client_id', 'warehouse_id', 'order_date', 'order_status',
        'payment_status', 'payment_method', 'subtotal', 'discount_type', 'discount_value',
        'discount_amount', 'shipping_charges', 'tax_amount', 'grand_total', 'paid_amount',
        'due_amount', 'customer_name_snapshot', 'customer_phone_snapshot', 'customer_email_snapshot',
        'shipping_address', 'city', 'area', 'postal_code', 'order_notes', 'internal_notes',
        'created_by', 'updated_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'client_id' => 'integer',
        'warehouse_id' => 'integer',
        'created_by' => 'integer',
        'updated_by' => 'integer',
        'subtotal' => 'float',
        'discount_value' => 'float',
        'discount_amount' => 'float',
        'shipping_charges' => 'float',
        'tax_amount' => 'float',
        'grand_total' => 'float',
        'paid_amount' => 'float',
        'due_amount' => 'float',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function items()
    {
        return $this->hasMany(ManualOrderItem::class);
    }

    public function dispatches()
    {
        return $this->hasMany(Dispatch::class);
    }

    public function activities()
    {
        return $this->hasMany(ManualOrderActivity::class)->orderByDesc('id');
    }

    public function stockAffected()
    {
        return in_array($this->order_status, self::STOCK_DEDUCTING_STATUSES, true);
    }
}
