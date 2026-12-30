<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Sale extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'date', 'Ref', 'is_pos', 'client_id', 'GrandTotal', 'qte_retturn', 'TaxNet', 'tax_rate', 'notes',
        'total_retturn', 'warehouse_id', 'user_id', 'statut', 'discount', 'shipping',
        'paid_amount', 'payment_statut', 'created_at', 'updated_at', 'deleted_at','shipping_status',
        'returned_amount', 'return_status',
    ];

    protected $casts = [
        'is_pos' => 'integer',
        'GrandTotal' => 'double',
        'qte_retturn' => 'double',
        'total_retturn' => 'double',
        'user_id' => 'integer',
        'client_id' => 'integer',
        'warehouse_id' => 'integer',
        'discount' => 'double',
        'shipping' => 'double',
        'TaxNet' => 'double',
        'tax_rate' => 'double',
        'paid_amount' => 'double',
        'returned_amount' => 'double',
    ];

    public function user()
    {
        return $this->belongsTo('App\Models\User');
    }

    public function details()
    {
        return $this->hasMany('App\Models\SaleDetail');
    }

    public function client()
    {
        return $this->belongsTo('App\Models\Client');
    }

    public function facture()
    {
        return $this->hasMany('App\Models\PaymentSale');
    }

    public function warehouse()
    {
        return $this->belongsTo('App\Models\Warehouse');
    }

    public function returns()
    {
        return $this->hasMany('App\Models\SaleReturn');
    }

    /**
     * Recompute what has been returned against a sale.
     *
     * returned_amount = total of the non-deleted returns that were actually received.
     * return_status   = null (no return) | pending (return saved, not received yet)
     *                   | partial (part of the bill returned) | returned (whole bill returned)
     *
     * Call this after a sale return is created, edited or deleted.
     */
    public static function syncReturnState($saleId)
    {
        if (!$saleId) {
            return null;
        }

        $sale = static::withoutGlobalScopes()->where('id', $saleId)->first();
        if (!$sale) {
            return null;
        }

        $returns = SaleReturn::withoutGlobalScopes()
            ->where('sale_id', $saleId)
            ->whereNull('deleted_at')
            ->get(['id', 'GrandTotal', 'statut']);

        $received = (float) $returns->where('statut', 'received')->sum('GrandTotal');

        if ($returns->isEmpty()) {
            $status = null;
        } elseif ($received <= 0) {
            $status = 'pending';
        } elseif ($received + 0.005 >= (float) $sale->GrandTotal) {
            $status = 'returned';
        } else {
            $status = 'partial';
        }

        static::withoutGlobalScopes()->where('id', $saleId)->update([
            'returned_amount' => round($received, 2),
            'return_status' => $status,
        ]);

        return $status;
    }

}
