<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRecordBookCustomersTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('record_book_customers')) {
            Schema::create('record_book_customers', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('record_book_customers_user_id');
                $table->integer('warehouse_id')->index('record_book_customers_warehouse_id');
                $table->string('name', 192);
                $table->string('phone', 64);
                $table->string('shop_name', 192)->nullable();
                $table->string('nickname', 192)->nullable();
                $table->text('address')->nullable();
                $table->text('notes')->nullable();
                $table->decimal('opening_balance', 15, 2)->default(0);
                $table->string('opening_balance_type', 32)->nullable();
                $table->string('status', 32)->default('active')->index('record_book_customers_status');
                $table->integer('created_by')->index('record_book_customers_created_by');
                $table->timestamps(6);
                $table->softDeletes();

                $table->index(['warehouse_id', 'phone'], 'record_book_customers_warehouse_phone');
            });

            Schema::table('record_book_customers', function (Blueprint $table) {
                $table->foreign('user_id', 'record_book_customers_user_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('warehouse_id', 'record_book_customers_warehouse_fk')->references('id')->on('warehouses')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('created_by', 'record_book_customers_created_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('record_book_customers');
    }
}
