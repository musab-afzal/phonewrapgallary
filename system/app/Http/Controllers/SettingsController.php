<?php

namespace App\Http\Controllers;

use App\Models\Currency;
use App\Models\Setting;
use App\Models\PosSetting;
use App\Models\Client;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\UserWarehouse;
use App\Models\sms_gateway;
use File;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Http\Request;
use Intervention\Image\ImageManagerStatic as Image;
use \Nwidart\Modules\Facades\Module;
use Illuminate\Support\Facades\Config;

class SettingsController extends Controller
{


    //-------------- Update  Settings ---------------\\

    public function update(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'update', Setting::class);

        $setting = Setting::findOrFail($id);
        $currentAvatar = $setting->logo;
        if ($request->logo != $currentAvatar) {

            $image = $request->file('logo');
            $path = public_path() . '/images';
            $filename = rand(11111111, 99999999) . $image->getClientOriginalName();

            $image_resize = Image::make($image->getRealPath());
            $image_resize->resize(80, 80);
            $image_resize->save(public_path('/images/' . $filename));

            $userPhoto = $path . '/' . $currentAvatar;
            if (file_exists($userPhoto)) {
                if ($setting->logo != 'logo-default.png') {
                    @unlink($userPhoto);
                }
            }
        } else {
            $filename = $currentAvatar;
        }
        if ($request['currency'] != 'null') {
            $currency = $request['currency'];
        } else {
            $currency = null;
        }

        if ($request['client'] != 'null') {
            $client = $request['client'];
        } else {
            $client = null;
        }

        if ($request['warehouse'] != 'null') {
            $warehouse = $request['warehouse'];
        } else {
            $warehouse = null;
        }

        if ($request['sms_gateway'] != 'null') {
            $sms_gateway = $request['sms_gateway'];
        } else {
            $sms_gateway = null;
        }

        if ($request['default_language'] != 'null') {
            $default_language = $request['default_language'];
        } else {
            $default_language = 'en';
        }

        if($request['is_invoice_footer'] == '1' || $request['is_invoice_footer'] == 'true'){
            $is_invoice_footer = 1;
        }else{
            $is_invoice_footer = 0;
        }

        if($request['quotation_with_stock'] == '1' || $request['quotation_with_stock'] == 'true'){
            $quotation_with_stock = 1;
        }else{
            $quotation_with_stock = 0;
        }

        // an empty box of the form arrives as the text "null": save it as empty, not as that word
        $text = function ($key) use ($request) {
            $value = $request[$key];

            return ($value === 'null' || $value === 'undefined') ? null : $value;
        };

        Setting::whereId($id)->update([
            'currency_id' => $currency,
            'client_id' => $client,
            'warehouse_id' => $warehouse,
            'email' => $text('email'),
            'default_language' =>  $default_language,
            'CompanyName' => $text('CompanyName'),
            'CompanyPhone' => $text('CompanyPhone'),
            'CompanyAdress' => $text('CompanyAdress'),
            'footer' => $text('footer'),
            'developed_by' => $text('developed_by'),
            'is_invoice_footer' => $is_invoice_footer,
            'quotation_with_stock' => $quotation_with_stock,
            'invoice_footer' => $text('invoice_footer'),
            'sms_gateway' => $sms_gateway,
            'logo' => $filename,
        ]);

        // The time zone lives in the .env file. Only touch that file (and the config cache)
        // when the time zone really changed, not on every save of this form.
        $timezone = $request['timezone'] !== null && $request['timezone'] !== '' && $request['timezone'] !== 'null'
            ? $request['timezone']
            : 'UTC';
        $currentTimezone = env('APP_TIMEZONE') == null ? 'UTC' : env('APP_TIMEZONE');

        if ($timezone !== $currentTimezone) {
            $this->setEnvironmentValue([
                'APP_TIMEZONE' => '"' . $timezone . '"',
            ]);

            Artisan::call('config:cache');
            Artisan::call('config:clear');
        }

        return response()->json(['success' => true]);
    }


     //-------------- Get Pos Settings ---------------\\

     public function get_pos_Settings(Request $request)
     {
         $this->authorizeForUser($request->user('api'), 'pos_settings', Setting::class);

         $PosSetting = PosSetting::where('deleted_at', '=', null)->first();

         // a shop that never saved POS settings still gets a usable record
         if (!$PosSetting) {
             $PosSetting = PosSetting::create([
                 'note_customer' => 'Thank You For Shopping With Us . Please Come Again',
                 'show_note' => 1,
                 'show_barcode' => 1,
                 'show_discount' => 1,
                 'show_customer' => 1,
                 'show_email' => 1,
                 'show_phone' => 1,
                 'show_address' => 1,
                 'show_Warehouse' => 1,
                 'is_printable' => 1,
             ]);
             $PosSetting = PosSetting::find($PosSetting->id);
         }

         $helpers = new \App\utils\helpers();

         return response()->json([
             'pos_settings' => $PosSetting,
             // company details: used as the default text of the invoice and for the live preview
             'setting' => Setting::where('deleted_at', '=', null)->first(),
             'symbol' => $helpers->Get_Currency_Code(),
            ], 200);

    }


    //-------------- Update Pos settings ---------------\\

    public function update_pos_settings(Request $request, $id)
    {
        $this->authorizeForUser($request->user('api'), 'pos_settings', Setting::class);

        request()->validate([
            'note_customer' => 'nullable|string',
            'printer_type' => 'nullable|in:thermal,standard',
            'paper_size' => 'nullable|in:58mm,80mm,A4,A5',
            'font_size' => 'nullable|in:small,normal,large',
            'invoice_title' => 'nullable|string|max:191',
            'invoice_company_name' => 'nullable|string|max:191',
            'invoice_phone' => 'nullable|string|max:191',
            'invoice_email' => 'nullable|string|max:191',
            'invoice_address' => 'nullable|string|max:500',
            'invoice_header' => 'nullable|string|max:1000',
            'invoice_terms' => 'nullable|string|max:2000',
        ]);

        $flag = function ($key, $default = 0) use ($request) {
            if (!$request->has($key)) {
                return $default;
            }
            return filter_var($request[$key], FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        };

        $current = PosSetting::whereId($id)->firstOrFail();

        // paper size must belong to the chosen printer type
        $printer_type = $request->input('printer_type', $current->printer_type ?: 'thermal');
        $paper_size = $request->input('paper_size', $current->paper_size ?: '80mm');
        if ($printer_type == 'thermal' && !in_array($paper_size, ['58mm', '80mm'])) {
            $paper_size = '80mm';
        }
        if ($printer_type == 'standard' && !in_array($paper_size, ['A4', 'A5'])) {
            $paper_size = 'A4';
        }

        $current->update([
            'note_customer'  => (string) $request['note_customer'],
            'show_note'      => $flag('show_note', $current->show_note),
            'show_barcode'   => $flag('show_barcode', $current->show_barcode),
            'show_discount'  => $flag('show_discount', $current->show_discount),
            'show_customer'  => $flag('show_customer', $current->show_customer),
            'show_Warehouse' => $flag('show_Warehouse', $current->show_Warehouse),
            'show_email'     => $flag('show_email', $current->show_email),
            'show_phone'     => $flag('show_phone', $current->show_phone),
            'show_address'   => $flag('show_address', $current->show_address),
            'is_printable'   => $flag('is_printable', $current->is_printable),

            // invoice editor
            'printer_type'   => $printer_type,
            'paper_size'     => $paper_size,
            'font_size'      => $request->input('font_size', $current->font_size ?: 'normal'),
            'invoice_title'        => $request->input('invoice_title'),
            'invoice_company_name' => $request->input('invoice_company_name'),
            'invoice_phone'        => $request->input('invoice_phone'),
            'invoice_email'        => $request->input('invoice_email'),
            'invoice_address'      => $request->input('invoice_address'),
            'invoice_header'       => $request->input('invoice_header'),
            'invoice_terms'        => $request->input('invoice_terms'),
            'show_logo'         => $flag('show_logo', $current->show_logo),
            'show_company_name' => $flag('show_company_name', $current->show_company_name),
            'show_invoice_no'   => $flag('show_invoice_no', $current->show_invoice_no),
            'show_date'         => $flag('show_date', $current->show_date),
            'show_cashier'      => $flag('show_cashier', $current->show_cashier),
            'show_payments'     => $flag('show_payments', $current->show_payments),
            'show_item_code'    => $flag('show_item_code', $current->show_item_code),
        ]);

        return response()->json(['success' => true]);

    }


    //-------------- Get All Settings ---------------\\

    public function getSettings(Request $request)
    {
        $this->authorizeForUser($request->user('api'), 'view', Setting::class);

        $settings = Setting::where('deleted_at', '=', null)->first();
        if ($settings) {
            if ($settings->currency_id) {
                if (Currency::where('id', $settings->currency_id)->where('deleted_at', '=', null)->first()) {
                    $item['currency_id'] = $settings->currency_id;
                } else {
                    $item['currency_id'] = '';
                }
            } else {
                $item['currency_id'] = '';
            }

            if ($settings->client_id) {
                if (Client::where('id', $settings->client_id)->where('deleted_at', '=', null)->first()) {
                    $item['client_id'] = $settings->client_id;
                } else {
                    $item['client_id'] = '';
                }
            } else {
                $item['client_id'] = '';
            }

            if ($settings->warehouse_id) {
                if (Warehouse::where('id', $settings->warehouse_id)->where('deleted_at', '=', null)->first()) {
                    $item['warehouse_id'] = $settings->warehouse_id;
                } else {
                    $item['warehouse_id'] = '';
                }
            } else {
                $item['warehouse_id'] = '';
            }

            if ($settings->sms_gateway) {
                if (sms_gateway::where('id', $settings->sms_gateway)->where('deleted_at', '=', null)->first()) {
                    $item['sms_gateway'] = $settings->sms_gateway;
                } else {
                    $item['sms_gateway'] = '';
                }
            } else {
                $item['sms_gateway'] = '';
            }

            $item['id'] = $settings->id;
            $item['email'] = $settings->email;
            $item['CompanyName'] = $settings->CompanyName;
            $item['CompanyPhone'] = $settings->CompanyPhone;
            $item['CompanyAdress'] = $settings->CompanyAdress;
            $item['logo'] = $settings->logo;
            $item['footer'] = $settings->footer;
            $item['developed_by'] = $settings->developed_by;
            $item['default_language'] = $settings->default_language;
            $item['is_invoice_footer'] = $settings->is_invoice_footer;
            $item['invoice_footer'] = $settings->invoice_footer;
            $item['quotation_with_stock'] = $settings->quotation_with_stock;
            $item['timezone'] = env('APP_TIMEZONE') == null?'UTC':env('APP_TIMEZONE');

            $zones_array = array();
            $timestamp = time();
            foreach(timezone_identifiers_list() as $key => $zone){
                date_default_timezone_set($zone);
                $zones_array[$key]['zone'] = $zone;
                $zones_array[$key]['diff_from_GMT'] = 'UTC/GMT ' . date('P', $timestamp);
                $zones_array[$key]['label'] = $zones_array[$key]['diff_from_GMT'] . ' - ' . $zones_array[$key]['zone'];
            }

            $Currencies = Currency::where('deleted_at', null)->get(['id', 'name']);
            $clients = client::where('deleted_at', '=', null)->get(['id', 'name']);
            $sms_gateway = sms_gateway::where('deleted_at', '=', null)->get(['id', 'title']);

            //get warehouses assigned to user
            $user_auth = auth()->user();
            if($user_auth->is_all_warehouses){
                $warehouses = Warehouse::where('deleted_at', '=', null)->get(['id', 'name']);
            }else{
                $warehouses_id = UserWarehouse::where('user_id', $user_auth->id)->pluck('warehouse_id')->toArray();
                $warehouses = Warehouse::where('deleted_at', '=', null)->whereIn('id', $warehouses_id)->get(['id', 'name']);
            }

            return response()->json([
                'settings' => $item ,
                'currencies' => $Currencies,
                'clients' => $clients , 
                'warehouses' => $warehouses,
                'sms_gateway' => $sms_gateway,
                'zones_array' => $zones_array,
            ], 200);
        } else {
            return response()->json(['statut' => 'error'], 500);
        }
    }


    //-------------- Clear_Cache ---------------\\

    public function Clear_Cache(Request $request)
    {
        Artisan::call('cache:clear');
        Artisan::call('view:clear');
        Artisan::call('route:clear');
    }

   
    //-------------- Set Environment Value ---------------\\

    public function setEnvironmentValue(array $values)
    {
        $envFile = app()->environmentFilePath();
        $str = file_get_contents($envFile);
        if ($str === false) {
            return false;
        }

        foreach ($values as $envKey => $envValue) {
            $line = $envKey . '=' . $envValue;
            // the whole "KEY=..." line, wherever it is; every other line stays exactly as it was
            $pattern = '/^' . preg_quote($envKey, '/') . '=[^\r\n]*/m';

            if (preg_match($pattern, $str)) {
                $str = preg_replace_callback($pattern, function () use ($line) {
                    return $line;
                }, $str, 1);
            } else {
                // variable does not exist yet: add it on a new line at the end
                $str = rtrim($str, "\r\n") . PHP_EOL . $line . PHP_EOL;
            }
        }

        if (file_put_contents($envFile, $str) === false) {
            return false;
        }

        app()->loadEnvironmentFrom($envFile);    
    
        return true;
    }

}
