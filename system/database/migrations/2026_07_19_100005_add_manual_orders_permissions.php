<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AddManualOrdersPermissions extends Migration
{
    protected $permissions = [
        'manual_orders_view' => 'View Manual Orders',
        'manual_orders_add' => 'Create Manual Order',
        'manual_orders_edit' => 'Edit Manual Order',
        'manual_orders_delete_draft' => 'Delete Draft Manual Order',
        'manual_orders_confirm' => 'Confirm Manual Order',
        'manual_orders_view_all_warehouses' => "View All Warehouses' Manual Orders",
        'manual_orders_dispatch' => 'Dispatch Manual Order',
        'manual_orders_update_dispatch' => 'Update Dispatch',
        'manual_orders_mark_delivered' => 'Mark Manual Order Delivered',
        'manual_orders_cancel' => 'Cancel Manual Order',
        'manual_orders_manage_payment' => 'Manage Manual Order Payment',
        'manual_orders_print_order_slip' => 'Print Manual Order Slip',
        'manual_orders_print_packing_slip' => 'Print Packing Slip',
        'manual_orders_print_dispatch_proof' => 'Print Dispatch Proof',
        'manual_orders_download' => 'Download Manual Order PDF/Image',
        'manual_orders_upload_proof' => 'Upload Dispatch Proof',
        'manual_orders_delete_proof' => 'Delete Dispatch Proof',
    ];

    public function up()
    {
        if (! Schema::hasTable('permissions') || ! DB::table('permissions')->exists()) {
            return;
        }

        $now = now();

        foreach ($this->permissions as $name => $label) {
            $permissionId = DB::table('permissions')->where('name', $name)->value('id');

            if (! $permissionId) {
                $permissionId = DB::table('permissions')->insertGetId([
                    'name' => $name,
                    'label' => $label,
                    'description' => $label,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if (Schema::hasTable('roles') && DB::table('roles')->where('id', 1)->exists()) {
                $exists = DB::table('permission_role')
                    ->where('permission_id', $permissionId)
                    ->where('role_id', 1)
                    ->exists();

                if (! $exists) {
                    DB::table('permission_role')->insert([
                        'permission_id' => $permissionId,
                        'role_id' => 1,
                    ]);
                }
            }
        }
    }

    public function down()
    {
        if (! Schema::hasTable('permissions')) {
            return;
        }

        $permissionIds = DB::table('permissions')
            ->whereIn('name', array_keys($this->permissions))
            ->pluck('id');

        if ($permissionIds->isNotEmpty() && Schema::hasTable('permission_role')) {
            DB::table('permission_role')->whereIn('permission_id', $permissionIds)->delete();
        }

        DB::table('permissions')->whereIn('name', array_keys($this->permissions))->delete();
    }
}
