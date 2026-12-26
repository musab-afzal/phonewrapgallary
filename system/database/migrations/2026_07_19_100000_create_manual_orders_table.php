<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateManualOrdersTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('manual_orders')) {
            Schema::create('manual_orders', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('manual_orders_user_id');
                $table->string('order_number', 191)->unique('manual_orders_order_number_unique');
                $table->integer('client_id')->index('manual_orders_client_id');
                $table->integer('warehouse_id')->index('manual_orders_warehouse_id');
                $table->dateTime('order_date')->index('manual_orders_order_date');
                $table->string('order_status', 32)->default('draft')->index('manual_orders_order_status');
                $table->string('payment_status', 32)->default('unpaid')->index('manual_orders_payment_status');
                $table->string('payment_method', 64)->nullable();
                $table->decimal('subtotal', 15, 2)->default(0);
                $table->string('discount_type', 16)->nullable();
                $table->decimal('discount_value', 15, 2)->default(0);
                $table->decimal('discount_amount', 15, 2)->default(0);
                $table->decimal('shipping_charges', 15, 2)->default(0);
                $table->decimal('tax_amount', 15, 2)->default(0);
                $table->decimal('grand_total', 15, 2)->default(0);
                $table->decimal('paid_amount', 15, 2)->default(0);
                $table->decimal('due_amount', 15, 2)->default(0);
                $table->string('customer_name_snapshot', 191);
                $table->string('customer_phone_snapshot', 64);
                $table->string('customer_email_snapshot', 191)->nullable();
                $table->text('shipping_address');
                $table->string('city', 128)->nullable();
                $table->string('area', 128)->nullable();
                $table->string('postal_code', 32)->nullable();
                $table->text('order_notes')->nullable();
                $table->text('internal_notes')->nullable();
                $table->integer('created_by')->index('manual_orders_created_by');
                $table->integer('updated_by')->nullable();
                $table->timestamps(6);
                $table->softDeletes();

                $table->index(['warehouse_id', 'order_status'], 'manual_orders_warehouse_status');
            });

            Schema::table('manual_orders', function (Blueprint $table) {
                $table->foreign('user_id', 'manual_orders_user_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('client_id', 'manual_orders_client_fk')->references('id')->on('clients')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('warehouse_id', 'manual_orders_warehouse_fk')->references('id')->on('warehouses')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('created_by', 'manual_orders_created_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('manual_orders');
    }
}
