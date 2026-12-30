<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LedgerTransactionItem extends Model
{
    protected $fillable = [
        'ledger_transaction_id', 'product_id', 'product_variant_id', 'name',
        'quantity', 'price', 'total', 'stock_quantity',
    ];

    protected $casts = [
        'ledger_transaction_id' => 'integer',
        'product_id' => 'integer',
        'product_variant_id' => 'integer',
        'quantity' => 'float',
        'price' => 'float',
        'total' => 'float',
        'stock_quantity' => 'float',
    ];

    public function transaction()
    {
        return $this->belongsTo(LedgerTransaction::class, 'ledger_transaction_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
