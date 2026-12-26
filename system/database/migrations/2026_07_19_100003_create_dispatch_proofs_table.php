<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateDispatchProofsTable extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('dispatch_proofs')) {
            Schema::create('dispatch_proofs', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('dispatch_id')->index('dispatch_proofs_dispatch_id');
                $table->string('proof_type', 64);
                $table->string('proof_file', 255);
                $table->text('proof_notes')->nullable();
                $table->string('received_by', 191)->nullable();
                $table->dateTime('received_at')->nullable();
                $table->integer('uploaded_by')->index('dispatch_proofs_uploaded_by');
                $table->timestamps(6);
                $table->softDeletes();
            });

            Schema::table('dispatch_proofs', function (Blueprint $table) {
                $table->foreign('dispatch_id', 'dispatch_proofs_dispatch_fk')->references('id')->on('dispatches')->onUpdate('RESTRICT')->onDelete('RESTRICT');
                $table->foreign('uploaded_by', 'dispatch_proofs_uploaded_by_fk')->references('id')->on('users')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('dispatch_proofs');
    }
}
