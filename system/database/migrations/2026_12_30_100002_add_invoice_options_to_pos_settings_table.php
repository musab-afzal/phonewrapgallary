<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Invoice designer options for POS Settings: printer type / paper size and the
 * text shown on the receipt. Empty invoice_* texts fall back to System Settings.
 */
class AddInvoiceOptionsToPosSettingsTable extends Migration
{
    public function up()
    {
        Schema::table('pos_settings', function (Blueprint $table) {
            if (! Schema::hasColumn('pos_settings', 'printer_type')) {
                $table->string('printer_type', 20)->default('thermal');   // thermal | standard
                $table->string('paper_size', 20)->default('80mm');        // 58mm | 80mm | A4 | A5
                $table->string('font_size', 20)->default('normal');       // small | normal | large
                $table->string('invoice_title', 192)->nullable();
                $table->string('invoice_company_name', 192)->nullable();
                $table->string('invoice_phone', 192)->nullable();
                $table->string('invoice_email', 192)->nullable();
                $table->text('invoice_address')->nullable();
                $table->text('invoice_header')->nullable();
                $table->text('invoice_terms')->nullable();
                $table->boolean('show_logo')->default(1);
                $table->boolean('show_company_name')->default(1);
                $table->boolean('show_invoice_no')->default(1);
                $table->boolean('show_date')->default(1);
                $table->boolean('show_cashier')->default(0);
                $table->boolean('show_payments')->default(1);
                $table->boolean('show_item_code')->default(0);
            }
        });
    }

    public function down()
    {
        Schema::table('pos_settings', function (Blueprint $table) {
            foreach ([
                'printer_type', 'paper_size', 'font_size', 'invoice_title', 'invoice_company_name',
                'invoice_phone', 'invoice_email', 'invoice_address', 'invoice_header', 'invoice_terms',
                'show_logo', 'show_company_name', 'show_invoice_no', 'show_date', 'show_cashier',
                'show_payments', 'show_item_code',
            ] as $column) {
                if (Schema::hasColumn('pos_settings', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
}
