<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A "custom item" sold from the POS (a name + an amount typed by the cashier)
 * is stored against the tenant's hidden "Custom Item" service product, and the
 * name the cashier typed is kept here so invoices show it.
 */
class AddCustomNameToSaleDetailTables extends Migration
{
    private $tables = ['sale_details', 'sale_return_details'];

    public function up()
    {
        foreach ($this->tables as $tableName) {
            if (! Schema::hasColumn($tableName, 'custom_name')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->string('custom_name', 192)->nullable()->after('product_variant_id');
                });
            }
        }
    }

    public function down()
    {
        foreach ($this->tables as $tableName) {
            if (Schema::hasColumn($tableName, 'custom_name')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropColumn('custom_name');
                });
            }
        }
    }
}
