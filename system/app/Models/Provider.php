<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Provider extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'name', 'code', 'adresse', 'phone', 'country', 'email', 'city','tax_number'
    ];

    protected $casts = [
        'user_id' => 'integer',
        'code' => 'integer',
    ];

}
