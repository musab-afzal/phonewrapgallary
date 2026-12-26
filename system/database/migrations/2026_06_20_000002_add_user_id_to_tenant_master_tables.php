<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class AddUserIdToTenantMasterTables extends Migration
{
    private $tables = [
        'categories',
        'brands',
        'units',
        'warehouses',
        'clients',
        'providers',
        'settings',
        'pos_settings',
        'companies',
        'departments',
        'designations',
        'employees',
        'employee_accounts',
        'employee_experiences',
        'holidays',
        'leaves',
        'leave_types',
        'office_shifts',
    ];

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        $firstUserId = DB::table('users')->orderBy('id')->value('id');

        foreach ($this->tables as $tableName) {
            if (!Schema::hasColumn($tableName, 'user_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->integer('user_id')->nullable()->after('id')->index($tableName . '_user_id');
                });
            }

            if ($firstUserId) {
                DB::table($tableName)
                    ->whereNull('user_id')
                    ->update(['user_id' => $firstUserId]);
            }
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        foreach (array_reverse($this->tables) as $tableName) {
            if (Schema::hasColumn($tableName, 'user_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->dropIndex($tableName . '_user_id');
                    $table->dropColumn('user_id');
                });
            }
        }
    }
}
