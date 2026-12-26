<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeAccount extends Model
{
    use BelongsToTenant, HasFactory;

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'user_id','employee_id','bank_name','bank_branch','account_no','note'

    ];

    protected $casts = [
        'user_id'     => 'integer',
        'employee_id'     => 'integer',
    ];


    public function employee()
    {
        return $this->hasOne('App\Models\Employee', 'id', 'employee_id');
    }

}
