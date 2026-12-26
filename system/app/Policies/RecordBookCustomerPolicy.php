<?php

namespace App\Policies;

use App\Models\Permission;
use App\Models\RecordBookCustomer;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class RecordBookCustomerPolicy
{
    use HandlesAuthorization;

    protected function hasPermission(User $user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user->hasRole($permission->roles);
    }

    public function view(User $user)
    {
        return $this->hasPermission($user, 'record_book_view');
    }

    public function create(User $user)
    {
        return $this->hasPermission($user, 'record_book_customer_create');
    }

    public function update(User $user)
    {
        return $this->hasPermission($user, 'record_book_customer_edit');
    }

    public function delete(User $user)
    {
        return $this->hasPermission($user, 'record_book_customer_delete');
    }

    public function printExport(User $user)
    {
        return $this->hasPermission($user, 'record_book_print_export');
    }
}
