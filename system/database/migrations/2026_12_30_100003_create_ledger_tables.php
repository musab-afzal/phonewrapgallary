<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ledger (khata): shopkeepers / market people who take goods on credit.
 *
 * ledger_parties            - the person or shop (name, phone, opening balance)
 * ledger_transactions       - one row per entry: goods given, goods returned, payment in / out
 * ledger_transaction_items  - the lines of a "goods" entry (a product or a custom item, manual price)
 *
 * Balance of a party = opening balance + sale + payment_out - return - payment_in
 * (positive: they owe us, negative: we owe them).
 */
class CreateLedgerTables extends Migration
{
    public function up()
    {
        if (! Schema::hasTable('ledger_parties')) {
            Schema::create('ledger_parties', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('ledger_parties_user_id');
                $table->string('name', 192);
                $table->string('phone', 64)->nullable();
                $table->string('shop_name', 192)->nullable();
                $table->text('address')->nullable();
                $table->text('notes')->nullable();
                // Signed: positive = the party owes us, negative = we owe the party.
                $table->decimal('opening_balance', 15, 2)->default(0);
                $table->string('status', 32)->default('active');
                $table->integer('created_by')->nullable();
                $table->timestamps(6);
                $table->softDeletes();
            });
        }

        if (! Schema::hasTable('ledger_transactions')) {
            Schema::create('ledger_transactions', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('user_id')->index('ledger_transactions_user_id');
                $table->integer('ledger_party_id')->index('ledger_transactions_party_id');
                $table->integer('warehouse_id')->nullable()->index('ledger_transactions_warehouse_id');
                $table->string('Ref', 64)->index('ledger_transactions_ref');
                // sale | return | payment_in | payment_out
                $table->string('type', 32)->index('ledger_transactions_type');
                $table->dateTime('date')->index('ledger_transactions_date');
                $table->decimal('amount', 15, 2)->default(0);
                $table->string('payment_method', 80)->nullable();
                $table->text('notes')->nullable();
                $table->integer('created_by')->nullable();
                $table->integer('updated_by')->nullable();
                $table->timestamps(6);
                $table->softDeletes();
                $table->index(['ledger_party_id', 'date', 'id'], 'ledger_transactions_party_date_id');
            });

            Schema::table('ledger_transactions', function (Blueprint $table) {
                $table->foreign('ledger_party_id', 'ledger_transactions_party_fk')
                    ->references('id')->on('ledger_parties')->onUpdate('RESTRICT')->onDelete('RESTRICT');
            });
        }

        if (! Schema::hasTable('ledger_transaction_items')) {
            Schema::create('ledger_transaction_items', function (Blueprint $table) {
                $table->engine = 'InnoDB';
                $table->integer('id', true);
                $table->integer('ledger_transaction_id')->index('ledger_items_transaction_id');
                // NULL product_id = custom item (free text name + manual price, no stock movement)
                $table->integer('product_id')->nullable()->index('ledger_items_product_id');
                $table->integer('product_variant_id')->nullable();
                $table->string('name', 192);
                $table->decimal('quantity', 15, 3)->default(1);
                $table->decimal('price', 15, 2)->default(0);
                $table->decimal('total', 15, 2)->default(0);
                // quantity actually taken from / put back into warehouse stock (base unit);
                // kept so an edit or delete can undo exactly what was moved
                $table->decimal('stock_quantity', 15, 4)->default(0);
                $table->timestamps(6);
            });

            Schema::table('ledger_transaction_items', function (Blueprint $table) {
                $table->foreign('ledger_transaction_id', 'ledger_items_transaction_fk')
                    ->references('id')->on('ledger_transactions')->onUpdate('RESTRICT')->onDelete('CASCADE');
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('ledger_transaction_items');
        Schema::dropIfExists('ledger_transactions');
        Schema::dropIfExists('ledger_parties');
    }
}
