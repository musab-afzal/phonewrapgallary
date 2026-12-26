<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AddDigitalRecordBookPermissions extends Migration
{
    protected $permissions = [
        'record_book_view' => 'View Digital Record Book',
        'record_book_customer_create' => 'Create Record Book Customer',
        'record_book_customer_edit' => 'Edit Record Book Customer',
        'record_book_customer_delete' => 'Delete Record Book Customer',
        'record_book_entry_create' => 'Create Record Book Entry',
        'record_book_entry_edit' => 'Edit Record Book Entry',
        'record_book_entry_delete' => 'Delete Record Book Entry',
        'record_book_print_export' => 'Print or Export Record Book Ledger',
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
