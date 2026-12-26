<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateRecordBookEntriesTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('record_book_entries')) {
            Schema::create('record_book_entries', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('record_book_entries_user_id');
                $table->integer('record_book_customer_id')->index('record_book_entries_customer_id');
                $table->integer('warehouse_id')->index('record_book_entries_warehouse_id');
                $table->string('entry_type', 32)->index('record_book_entries_entry_type');
                $table->decimal('amount', 15, 2);
                $table->date('entry_date')->index('record_book_entries_entry_date');
                $table->text('description')->nullable();
                $table->string('reference_number', 192)->nullable()->index('record_book_entries_reference_number');
                $table->string('payment_method', 80)->nullable();
                $table->string('attachment', 255)->nullable();
                $table->integer('created_by')->index('record_book_entries_created_by');
                $table->integer('updated_by')->nullable()->index('record_book_entries_updated_by');
                $table->timestamps(6);
                $table->softDeletes();

                $table->index(['warehouse_id', 'entry_type', 'entry_date'], 'record_book_entries_warehouse_type_date');
                $table->index(['record_book_customer_id', 'entry_date', 'id'], 'record_book_entries_customer_date_id');
            });

            Schema::table('record_book_entries', function (Blueprint $table) {
                $table->foreign('user_id', 'record_book_entries_user_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('record_book_customer_id', 'record_book_entries_customer_fk')->references('id')->on('record_book_customers')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('warehouse_id', 'record_book_entries_warehouse_fk')->references('id')->on('warehouses')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('created_by', 'record_book_entries_created_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('record_book_entries');
    }
}
