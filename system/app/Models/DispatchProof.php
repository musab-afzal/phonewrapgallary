<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenantThroughRelation;
use Illuminate\Database\Eloquent\Model;

class DispatchProof extends Model
{
    use BelongsToTenantThroughRelation;

    protected static $tenantRelation = 'dispatch.order';

    protected $dates = ['deleted_at'];

    const PROOF_TYPES = ['courier_receipt', 'booking_slip', 'parcel_image', 'delivery_proof', 'customer_signature', 'other'];

    protected $fillable = [
        'dispatch_id', 'proof_type', 'proof_file', 'proof_notes', 'received_by', 'received_at', 'uploaded_by',
    ];

    protected $casts = [
        'dispatch_id' => 'integer',
        'uploaded_by' => 'integer',
    ];

    public function dispatch()
    {
        return $this->belongsTo(Dispatch::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
