<?php

namespace App\Policies;

use App\Models\ManualOrder;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ManualOrderPolicy
{
    use HandlesAuthorization;

    protected function hasPermission(User $user, $permissionName)
    {
        $permission = Permission::where('name', $permissionName)->first();

        return $permission && $user->hasRole($permission->roles);
    }

    public function view(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_view');
    }

    public function create(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_add');
    }

    public function update(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_edit');
    }

    public function delete(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_delete_draft');
    }

    public function confirm(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_confirm');
    }

    public function viewAllWarehouses(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_view_all_warehouses');
    }

    public function dispatch(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_dispatch');
    }

    public function updateDispatch(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_update_dispatch');
    }

    public function markDelivered(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_mark_delivered');
    }

    public function cancel(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_cancel');
    }

    public function managePayment(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_manage_payment');
    }

    public function printOrderSlip(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_print_order_slip');
    }

    public function printPackingSlip(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_print_packing_slip');
    }

    public function printDispatchProof(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_print_dispatch_proof');
    }

    public function download(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_download');
    }

    public function uploadProof(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_upload_proof');
    }

    public function deleteProof(User $user)
    {
        return $this->hasPermission($user, 'manual_orders_delete_proof');
    }

    public function checkRecord(User $user, ManualOrder $order)
    {
        return $user->id === $order->user_id;
    }
}
