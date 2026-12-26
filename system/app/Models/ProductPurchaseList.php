<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class ProductPurchaseList extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'list_number', 'provider_id', 'list_date', 'title', 'notes',
        'status', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'provider_id' => 'integer',
        'created_by' => 'integer',
        'updated_by' => 'integer',
    ];

    public function provider()
    {
        return $this->belongsTo(Provider::class);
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
        return $this->hasMany(ProductPurchaseListItem::class)->orderBy('sort_order')->orderBy('id');
    }
}
