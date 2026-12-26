<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateManualOrderItemsTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('manual_order_items')) {
            Schema::create('manual_order_items', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('manual_order_id')->index('manual_order_items_order_id');
                $table->integer('product_id')->index('manual_order_items_product_id');
                $table->integer('product_variant_id')->nullable();
                $table->string('product_name_snapshot', 191);
                $table->string('product_code_snapshot', 191)->nullable();
                $table->string('sku_snapshot', 191)->nullable();
                $table->decimal('quantity', 15, 4);
                $table->decimal('unit_price', 15, 2);
                $table->decimal('discount_amount', 15, 2)->default(0);
                $table->decimal('tax_amount', 15, 2)->default(0);
                $table->decimal('line_total', 15, 2);
                $table->timestamps(6);
                $table->softDeletes();
            });

            Schema::table('manual_order_items', function (Blueprint $table) {
                $table->foreign('manual_order_id', 'manual_order_items_order_fk')->references('id')->on('manual_orders')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('product_id', 'manual_order_items_product_fk')->references('id')->on('products')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('manual_order_items');
    }
}
