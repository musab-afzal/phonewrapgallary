<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Designation extends Model
{
    use BelongsToTenant, HasFactory;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id', 'designation','department_id','company_id'
    ];

    protected $casts = [
        'user_id' => 'integer',
        'department_id' => 'integer',
        'company_id'    => 'integer',
    ];


    public function company()
    {
        return $this->hasOne('App\Models\Company', 'id', 'company_id');
    }

    public function department()
    {
        return $this->hasOne('App\Models\Department', 'id', 'department_id');
    }
}
