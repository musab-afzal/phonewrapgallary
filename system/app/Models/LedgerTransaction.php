<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class LedgerTransaction extends Model
{
    use BelongsToTenant;

    /** Entry types and the direction they move the party balance (+ they owe us more). */
    const SIGNS = [
        'sale' => 1,
        'payment_out' => 1,
        'return' => -1,
        'payment_in' => -1,
    ];

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'ledger_party_id', 'warehouse_id', 'Ref', 'type', 'date', 'amount',
        'payment_method', 'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'ledger_party_id' => 'integer',
        'warehouse_id' => 'integer',
        'amount' => 'float',
        'created_by' => 'integer',
        'updated_by' => 'integer',
    ];

    public function party()
    {
        return $this->belongsTo(LedgerParty::class, 'ledger_party_id');
    }

    public function items()
    {
        return $this->hasMany(LedgerTransactionItem::class, 'ledger_transaction_id');
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** +amount when the entry raises what the party owes us, -amount when it lowers it. */
    public function signedAmount()
    {
        return (self::SIGNS[$this->type] ?? 0) * (float) $this->amount;
    }
}
