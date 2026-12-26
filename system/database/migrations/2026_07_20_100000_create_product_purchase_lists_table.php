<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProductPurchaseListsTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('product_purchase_lists')) {
            Schema::create('product_purchase_lists', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('product_purchase_lists_user_id');
                $table->string('list_number', 191)->unique('product_purchase_lists_number_unique');
                $table->integer('provider_id')->nullable()->index('product_purchase_lists_provider_id');
                $table->date('list_date')->index('product_purchase_lists_date');
                $table->string('title', 191)->nullable();
                $table->text('notes');
                $table->string('status', 32)->default('draft')->index('product_purchase_lists_status');
                $table->integer('created_by')->index('product_purchase_lists_created_by');
                $table->integer('updated_by')->nullable()->index('product_purchase_lists_updated_by');
                $table->timestamps(6);
                $table->softDeletes();

                $table->index(['user_id', 'list_date'], 'product_purchase_lists_user_date');
            });

            Schema::table('product_purchase_lists', function (Blueprint $table) {
                $table->foreign('user_id', 'product_purchase_lists_user_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('provider_id', 'product_purchase_lists_provider_fk')->references('id')->on('providers')->onUpdate('RESTRICT')->onDelete('SET NULL');
                $table->foreign('created_by', 'product_purchase_lists_created_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('updated_by', 'product_purchase_lists_updated_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('SET NULL');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('product_purchase_lists');
    }
}
