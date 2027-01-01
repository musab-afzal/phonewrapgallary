<?php

namespace App\utils;

use App\Models\Client;
use App\Models\Setting;
use App\Models\UserWarehouse;
use App\Models\Warehouse;

/**
 * The warehouse and the customer that are selected when nobody chose one.
 * Settings > System Settings holds the shop's own choice; when it is empty, or points to
 * a record that was deleted, the first warehouse and the walk-in customer are used.
 */
class ShopDefaults
{
    const WALK_IN_NAME = 'walk-in-customer';

    /** Id of the default warehouse the signed-in user may use, or null when there is none. */
    public static function warehouseId()
    {
        $user = auth()->user();
        $query = Warehouse::where('deleted_at', '=', null);

        if ($user && !$user->is_all_warehouses) {
            $query->whereIn('id', UserWarehouse::where('user_id', $user->id)->pluck('warehouse_id'));
        }

        $ids = $query->orderBy('id')->pluck('id')->map(function ($id) {
            return (int) $id;
        });

        $setting = Setting::where('deleted_at', '=', null)->first();
        $chosen = $setting ? (int) $setting->warehouse_id : 0;

        return $ids->contains($chosen) ? $chosen : $ids->first();
    }

    /** The default customer of the shop: the one in the settings, otherwise the walk-in customer. */
    public static function client()
    {
        $setting = Setting::where('deleted_at', '=', null)->first();

        if ($setting && $setting->client_id) {
            $client = Client::where('deleted_at', '=', null)->where('id', $setting->client_id)->first();
            if ($client) {
                return $client;
            }
        }

        $client = Client::where('deleted_at', '=', null)
            ->whereRaw("LOWER(REPLACE(REPLACE(name, '-', ''), ' ', '')) LIKE 'walkin%'")
            ->orderBy('id')
            ->first();

        return $client ?: Client::create([
            'name' => self::WALK_IN_NAME,
            'code' => app(\App\Http\Controllers\ClientController::class)->getNumberOrder(),
            'email' => '',
            'phone' => '',
            'country' => '',
            'city' => '',
            'adresse' => '',
        ]);
    }
}
