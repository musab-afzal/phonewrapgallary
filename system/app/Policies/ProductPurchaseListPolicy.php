<?php

namespace App\Policies;

use App\Models\Permission;
use App\Models\ProductPurchaseList;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ProductPurchaseListPolicy
{
    use HandlesAuthorization;

    protected function hasPermission(User $user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user->hasRole($permission->roles);
    }

    public function view(User $user)
    {
        return $this->hasPermission($user, 'product_purchase_lists_view');
    }

    public function create(User $user)
    {
        return $this->hasPermission($user, 'product_purchase_lists_add');
    }

    public function update(User $user)
    {
        return $this->hasPermission($user, 'product_purchase_lists_edit');
    }

    public function delete(User $user)
    {
        return $this->hasPermission($user, 'product_purchase_lists_delete');
    }

    public function printDownload(User $user)
    {
        return $this->hasPermission($user, 'product_purchase_lists_print_download');
    }

    public function checkRecord(User $user, ProductPurchaseList $list)
    {
        return $user->id === $list->user_id;
    }
}
