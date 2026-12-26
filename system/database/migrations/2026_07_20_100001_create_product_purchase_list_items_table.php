<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProductPurchaseListItemsTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('product_purchase_list_items')) {
            Schema::create('product_purchase_list_items', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('product_purchase_list_id')->index('ppl_items_list_id');
                $table->string('product_name', 191);
                $table->decimal('quantity', 15, 4);
                $table->string('color_name', 128)->nullable();
                $table->text('notes')->nullable();
                $table->integer('sort_order')->default(0)->index('ppl_items_sort_order');
                $table->timestamps(6);
                $table->softDeletes();

                $table->index(['product_purchase_list_id', 'sort_order'], 'ppl_items_list_sort');
            });

            Schema::table('product_purchase_list_items', function (Blueprint $table) {
                $table->foreign('product_purchase_list_id', 'ppl_items_list_fk')->references('id')->on('product_purchase_lists')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('product_purchase_list_items');
    }
}
