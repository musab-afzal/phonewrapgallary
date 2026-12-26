<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateDispatchesTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('dispatches')) {
            Schema::create('dispatches', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('manual_order_id')->index('dispatches_order_id');
                $table->string('dispatch_number', 191)->unique('dispatches_dispatch_number_unique');
                $table->string('courier_name', 191)->nullable();
                $table->string('courier_service', 191)->nullable();
                $table->string('tracking_number', 191)->nullable()->index('dispatches_tracking_number');
                $table->dateTime('dispatch_date');
                $table->date('expected_delivery_date')->nullable();
                $table->integer('parcel_count')->default(1);
                $table->decimal('package_weight', 10, 2)->nullable();
                $table->decimal('shipping_charges', 15, 2)->default(0);
                $table->decimal('cod_amount', 15, 2)->default(0);
                $table->string('dispatch_status', 32)->default('pending')->index('dispatches_dispatch_status');
                $table->string('receiver_name', 191)->nullable();
                $table->string('receiver_phone', 64)->nullable();
                $table->text('dispatch_notes')->nullable();
                $table->integer('dispatched_by')->index('dispatches_dispatched_by');
                $table->timestamps(6);
                $table->softDeletes();
            });

            Schema::table('dispatches', function (Blueprint $table) {
                $table->foreign('manual_order_id', 'dispatches_order_fk')->references('id')->on('manual_orders')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('dispatched_by', 'dispatches_dispatched_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('dispatches');
    }
}
