<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateManualOrderActivitiesTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('manual_order_activities')) {
            Schema::create('manual_order_activities', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('manual_order_id')->index('manual_order_activities_order_id');
                $table->string('action', 64);
                $table->text('description')->nullable();
                $table->integer('causer_id')->nullable()->index('manual_order_activities_causer_id');
                $table->timestamps(6);
            });

            Schema::table('manual_order_activities', function (Blueprint $table) {
                $table->foreign('manual_order_id', 'manual_order_activities_order_fk')->references('id')->on('manual_orders')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('manual_order_activities');
    }
}
