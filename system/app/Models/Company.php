<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use BelongsToTenant, HasFactory;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', "name",'email','phone','country'
    ];

    protected $casts = [
        'user_id' => 'integer',
    ];

}
