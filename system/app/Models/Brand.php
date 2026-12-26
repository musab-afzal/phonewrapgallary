<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Brand extends Model
{
    use BelongsToTenant;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'name', 'description', 'image',
    ];

    protected $casts = [
        'user_id' => 'integer',
    ];

}
