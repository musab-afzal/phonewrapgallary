<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class RecordBookEntry extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id',
        'record_book_customer_id',
        'warehouse_id',
        'entry_type',
        'amount',
        'entry_date',
        'description',
        'reference_number',
        'payment_method',
        'attachment',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'record_book_customer_id' => 'integer',
        'warehouse_id' => 'integer',
        'amount' => 'float',
        'created_by' => 'integer',
        'updated_by' => 'integer',
    ];

    public function customer()
    {
        return $this->belongsTo(RecordBookCustomer::class, 'record_book_customer_id');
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
}
