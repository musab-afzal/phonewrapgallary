<?php

namespace App\Policies;

use App\Models\Permission;
use App\Models\RecordBookEntry;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class RecordBookEntryPolicy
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
        return $this->hasPermission($user, 'record_book_entry_create');
    }

    public function update(User $user)
    {
        return $this->hasPermission($user, 'record_book_entry_edit');
    }

    public function delete(User $user)
    {
        return $this->hasPermission($user, 'record_book_entry_delete');
    }
}
