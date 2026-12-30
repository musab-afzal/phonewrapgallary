<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class LedgerParty extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'name', 'phone', 'shop_name', 'address', 'notes',
        'opening_balance', 'status', 'created_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'opening_balance' => 'float',
        'created_by' => 'integer',
    ];

    public function transactions()
    {
        return $this->hasMany(LedgerTransaction::class, 'ledger_party_id');
    }
}
