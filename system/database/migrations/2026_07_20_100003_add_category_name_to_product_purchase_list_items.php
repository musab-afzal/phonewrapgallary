<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddCategoryNameToProductPurchaseListItems extends Migration
{
    public function up()
    {
        if (Schema::hasTable('product_purchase_list_items') && ! Schema::hasColumn('product_purchase_list_items', 'category_name')) {
            Schema::table('product_purchase_list_items', function (Blueprint $table) {
                $table->string('category_name', 128)->nullable()->after('product_name');
            });
        }
    }

    public function down()
    {
        if (Schema::hasTable('product_purchase_list_items') && Schema::hasColumn('product_purchase_list_items', 'category_name')) {
            Schema::table('product_purchase_list_items', function (Blueprint $table) {
                $table->dropColumn('category_name');
            });
        }
    }
}
