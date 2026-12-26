<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class RecordBookCustomer extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id',
        'warehouse_id',
        'name',
        'phone',
        'shop_name',
        'nickname',
        'address',
        'notes',
        'opening_balance',
        'opening_balance_type',
        'status',
        'created_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'warehouse_id' => 'integer',
        'created_by' => 'integer',
        'opening_balance' => 'float',
    ];

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function entries()
    {
        return $this->hasMany(RecordBookEntry::class);
    }
}
