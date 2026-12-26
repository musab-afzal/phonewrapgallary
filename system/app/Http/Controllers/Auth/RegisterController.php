<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Client;
use App\Models\ExpenseCategory;
use App\Models\PosSetting;
use App\Models\Provider;
use App\Models\Role;
use App\Models\role_user;
use App\Models\Setting;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserWarehouse;
use App\Models\Warehouse;
use App\Providers\RouteServiceProvider;
use Illuminate\Foundation\Auth\RegistersUsers;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class RegisterController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Register Controller
    |--------------------------------------------------------------------------
    |
    | This controller handles the registration of new users as well as their
    | validation and creation. By default this controller uses a trait to
    | provide this functionality without requiring any additional code.
    |
    */

    use RegistersUsers;

    /**
     * Where to redirect users after registration.
     *
     * @var string
     */
    protected $redirectTo = RouteServiceProvider::HOME;

    /**
     * Create a new controller instance.
     *
     * @return void
     */
    public function __construct()
    {
        $this->middleware('guest');
    }

    /**
     * Get a validator for an incoming registration request.
     *
     * @param  array  $data
     * @return \Illuminate\Contracts\Validation\Validator
     */
    protected function validator(array $data)
    {
        return Validator::make($data, [
            'firstname' => ['required', 'string', 'max:255'],
            'lastname' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:192', 'unique:users'],
            'phone' => ['required', 'string', 'max:192'],
            'email' => ['required', 'string', 'email', 'max:192', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);
    }

    /**
     * Create a new user instance after a valid registration.
     *
     * @param  array  $data
     * @return \App\Models\User
     */
    protected function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            $roleId = Role::where('status', 1)->orderBy('id')->value('id')
                ?: Role::orderBy('id')->value('id')
                ?: 1;

            $user = User::create([
                'firstname' => $data['firstname'],
                'lastname' => $data['lastname'],
                'username' => $data['username'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'password' => Hash::make($data['password']),
                'avatar' => 'no_avatar.png',
                'role_id' => $roleId,
                'statut' => 1,
                'is_all_warehouses' => 1,
            ]);

            role_user::create([
                'user_id' => $user->id,
                'role_id' => $roleId,
            ]);

            $warehouse = Warehouse::create([
                'user_id' => $user->id,
                'name' => 'Default Warehouse',
                'mobile' => $data['phone'],
                'email' => $data['email'],
            ]);

            UserWarehouse::create([
                'user_id' => $user->id,
                'warehouse_id' => $warehouse->id,
            ]);

            $client = Client::create([
                'user_id' => $user->id,
                'name' => 'walk-in-customer',
                'code' => 1,
                'email' => $data['email'],
                'phone' => $data['phone'],
                'country' => 'N/A',
                'city' => 'N/A',
                'adresse' => 'N/A',
            ]);

            Provider::create([
                'user_id' => $user->id,
                'name' => 'Default Supplier',
                'code' => 1,
                'email' => $data['email'],
                'phone' => $data['phone'],
                'country' => 'N/A',
                'city' => 'N/A',
                'adresse' => 'N/A',
            ]);

            Category::create([
                'user_id' => $user->id,
                'code' => 'GEN',
                'name' => 'General',
            ]);

            ExpenseCategory::create([
                'user_id' => $user->id,
                'name' => 'General',
                'description' => 'General expenses',
            ]);

            Unit::create([
                'user_id' => $user->id,
                'name' => 'Piece',
                'ShortName' => 'Pc',
                'base_unit' => null,
                'operator' => '*',
                'operator_value' => 1,
            ]);

            $defaultSetting = Setting::withoutGlobalScopes()->first();

            Setting::create([
                'user_id' => $user->id,
                'email' => $data['email'],
                'currency_id' => $defaultSetting ? $defaultSetting->currency_id : 1,
                'client_id' => $client->id,
                'warehouse_id' => $warehouse->id,
                'CompanyName' => $data['firstname'] . ' ' . $data['lastname'],
                'CompanyPhone' => $data['phone'],
                'CompanyAdress' => 'N/A',
                'quotation_with_stock' => $defaultSetting ? $defaultSetting->quotation_with_stock : 1,
                'logo' => $defaultSetting ? $defaultSetting->logo : 'logo-default.png',
                'footer' => $defaultSetting ? $defaultSetting->footer : 'Stocky - Ultimate Inventory With POS',
                'developed_by' => $defaultSetting ? $defaultSetting->developed_by : 'Stocky',
                'default_language' => $defaultSetting ? $defaultSetting->default_language : 'en',
                'is_invoice_footer' => $defaultSetting ? $defaultSetting->is_invoice_footer : 0,
                'invoice_footer' => $defaultSetting ? $defaultSetting->invoice_footer : null,
            ]);

            $defaultPosSetting = PosSetting::withoutGlobalScopes()->first();

            PosSetting::create([
                'user_id' => $user->id,
                'note_customer' => $defaultPosSetting ? $defaultPosSetting->note_customer : 'Thank You For Shopping With Us . Please Come Again',
                'show_note' => $defaultPosSetting ? $defaultPosSetting->show_note : 1,
                'show_barcode' => $defaultPosSetting ? $defaultPosSetting->show_barcode : 1,
                'show_discount' => $defaultPosSetting ? $defaultPosSetting->show_discount : 1,
                'show_customer' => $defaultPosSetting ? $defaultPosSetting->show_customer : 1,
                'show_email' => $defaultPosSetting ? $defaultPosSetting->show_email : 1,
                'show_phone' => $defaultPosSetting ? $defaultPosSetting->show_phone : 1,
                'show_address' => $defaultPosSetting ? $defaultPosSetting->show_address : 1,
                'is_printable' => $defaultPosSetting ? $defaultPosSetting->is_printable : 1,
                'show_Warehouse' => $defaultPosSetting ? $defaultPosSetting->show_Warehouse : 1,
            ]);

            return $user;
        });
    }
}
