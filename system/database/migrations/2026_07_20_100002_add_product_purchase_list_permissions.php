<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AddProductPurchaseListPermissions extends Migration
{
    protected $permissions = [
        'product_purchase_lists_view' => 'View Product Purchase Lists',
        'product_purchase_lists_add' => 'Create Product Purchase List',
        'product_purchase_lists_edit' => 'Edit Product Purchase List',
        'product_purchase_lists_delete' => 'Delete Product Purchase List',
        'product_purchase_lists_print_download' => 'Print/Download Product Purchase List',
    ];

    public function up()
    {
        if (! Schema::hasTable('permissions')) {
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

            if (Schema::hasTable('roles') && Schema::hasTable('permission_role') && DB::table('roles')->where('id', 1)->exists()) {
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
