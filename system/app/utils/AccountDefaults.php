<?php

namespace App\utils;

use App\Models\Category;
use App\Models\Client;
use App\Models\ExpenseCategory;
use App\Models\PosSetting;
use App\Models\Provider;
use App\Models\Setting;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;

/**
 * Every login in this system is its own shop: settings, warehouses, customers, products
 * and sales belong to that one user (see Models\Concerns\BelongsToTenant).
 *
 * A user who signs up on the register page gets the starting records from
 * Auth\RegisterController. A user made in People > Users got none of them, and the
 * application answered "Server Error" as soon as that user signed in.
 * ensure() gives such a user the same starting records, once.
 */
class AccountDefaults
{
    public static function ensure(User $user)
    {
        if (Setting::withoutGlobalScopes()->where('user_id', $user->id)->whereNull('deleted_at')->exists()) {
            return;
        }

        DB::transaction(function () use ($user) {
            $own = function ($model) use ($user) {
                return $model::withoutGlobalScopes()->where('user_id', $user->id)->whereNull('deleted_at')->orderBy('id')->first();
            };

            $warehouse = $own(Warehouse::class) ?: Warehouse::create([
                'user_id' => $user->id,
                'name' => 'Default Warehouse',
                'mobile' => $user->phone,
                'email' => $user->email,
            ]);

            if (!UserWarehouse::where('user_id', $user->id)->where('warehouse_id', $warehouse->id)->exists()) {
                UserWarehouse::create(['user_id' => $user->id, 'warehouse_id' => $warehouse->id]);
            }

            $client = $own(Client::class) ?: Client::create([
                'user_id' => $user->id,
                'name' => 'walk-in-customer',
                'code' => 1,
                'email' => $user->email,
                'phone' => $user->phone,
                'country' => 'N/A',
                'city' => 'N/A',
                'adresse' => 'N/A',
            ]);

            $own(Provider::class) ?: Provider::create([
                'user_id' => $user->id,
                'name' => 'Default Supplier',
                'code' => 1,
                'email' => $user->email,
                'phone' => $user->phone,
                'country' => 'N/A',
                'city' => 'N/A',
                'adresse' => 'N/A',
            ]);

            $own(Category::class) ?: Category::create(['user_id' => $user->id, 'code' => 'GEN', 'name' => 'General']);

            $own(ExpenseCategory::class) ?: ExpenseCategory::create([
                'user_id' => $user->id,
                'name' => 'General',
                'description' => 'General expenses',
            ]);

            $own(Unit::class) ?: Unit::create([
                'user_id' => $user->id,
                'name' => 'Piece',
                'ShortName' => 'Pc',
                'base_unit' => null,
                'operator' => '*',
                'operator_value' => 1,
            ]);

            $base = Setting::withoutGlobalScopes()->whereNull('deleted_at')->orderBy('id')->first();

            Setting::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'currency_id' => $base ? $base->currency_id : 1,
                'client_id' => $client->id,
                'warehouse_id' => $warehouse->id,
                'CompanyName' => trim($user->firstname . ' ' . $user->lastname),
                'CompanyPhone' => $user->phone,
                'CompanyAdress' => 'N/A',
                'quotation_with_stock' => $base ? $base->quotation_with_stock : 1,
                'logo' => $base ? $base->logo : 'logo-default.png',
                'footer' => $base ? $base->footer : 'Ultimate Inventory With POS',
                'developed_by' => $base ? $base->developed_by : '',
                'default_language' => $base ? $base->default_language : 'en',
                'is_invoice_footer' => $base ? $base->is_invoice_footer : 0,
                'invoice_footer' => $base ? $base->invoice_footer : null,
            ]);

            if (!PosSetting::withoutGlobalScopes()->where('user_id', $user->id)->exists()) {
                $pos = PosSetting::withoutGlobalScopes()->orderBy('id')->first();

                PosSetting::create([
                    'user_id' => $user->id,
                    'note_customer' => $pos ? $pos->note_customer : 'Thank You For Shopping With Us . Please Come Again',
                    'show_note' => $pos ? $pos->show_note : 1,
                    'show_barcode' => $pos ? $pos->show_barcode : 1,
                    'show_discount' => $pos ? $pos->show_discount : 1,
                    'show_customer' => $pos ? $pos->show_customer : 1,
                    'show_email' => $pos ? $pos->show_email : 1,
                    'show_phone' => $pos ? $pos->show_phone : 1,
                    'show_address' => $pos ? $pos->show_address : 1,
                    'is_printable' => $pos ? $pos->is_printable : 1,
                    'show_Warehouse' => $pos ? $pos->show_Warehouse : 1,
                ]);
            }
        });
    }
}
