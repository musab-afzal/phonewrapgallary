<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Keeps, on every sale, how much of it came back as a sales return.
 *
 * returned_amount = total of the RECEIVED sales returns linked to the sale
 * return_status   = null | pending | partial | returned
 *
 * Both are maintained by App\Models\Sale::syncReturnState().
 */
class AddReturnTrackingToSalesTable extends Migration
{
    public function up()
    {
        Schema::table('sales', function (Blueprint $table) {
            if (! Schema::hasColumn('sales', 'returned_amount')) {
                $table->double('returned_amount')->default(0)->after('paid_amount');
            }
            if (! Schema::hasColumn('sales', 'return_status')) {
                $table->string('return_status', 32)->nullable()->after('returned_amount');
            }
        });

        // Backfill sales that already have returns.
        $saleIds = DB::table('sale_returns')
            ->whereNull('deleted_at')
            ->whereNotNull('sale_id')
            ->distinct()
            ->pluck('sale_id');

        foreach ($saleIds as $saleId) {
            $sale = DB::table('sales')->where('id', $saleId)->first();
            if (! $sale) {
                continue;
            }

            $received = (float) DB::table('sale_returns')
                ->whereNull('deleted_at')
                ->where('sale_id', $saleId)
                ->where('statut', 'received')
                ->sum('GrandTotal');

            if ($received <= 0) {
                $status = 'pending';
            } elseif ($received + 0.005 >= (float) $sale->GrandTotal) {
                $status = 'returned';
            } else {
                $status = 'partial';
            }

            DB::table('sales')->where('id', $saleId)->update([
                'returned_amount' => $received,
                'return_status' => $status,
            ]);
        }
    }

    public function down()
    {
        Schema::table('sales', function (Blueprint $table) {
            if (Schema::hasColumn('sales', 'return_status')) {
                $table->dropColumn('return_status');
            }
            if (Schema::hasColumn('sales', 'returned_amount')) {
                $table->dropColumn('returned_amount');
            }
        });
    }
}
