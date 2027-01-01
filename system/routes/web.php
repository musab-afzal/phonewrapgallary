<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
 */

//------------------------------------------------------------------\\

Route::post('/login', [
    'uses' => 'Auth\LoginController@login',
    'middleware' => 'Is_Active',
]);

Route::get('password/find/{token}', 'PasswordResetController@find');

//------------------------------------------------------------------\\

$installed = Storage::disk('public')->exists('installed');

if ($installed === false) {
    Route::get('/setup', [
        'uses' => 'SetupController@viewCheck',
    ])->name('setup');

    Route::get('/setup/step-1', [
        'uses' => 'SetupController@viewStep1',
    ]);

    Route::post('/setup/step-2', [
        'as' => 'setupStep1', 'uses' => 'SetupController@setupStep1',
    ]);

    Route::post('/setup/testDB', [
        'as' => 'testDB', 'uses' => 'TestDbController@testDB',
    ]);

    Route::get('/setup/step-2', [
        'uses' => 'SetupController@viewStep2',
    ]);

    Route::get('/setup/step-3', [
        'uses' => 'SetupController@viewStep3',
    ]);

    Route::get('/setup/finish', function () {

        return view('setup.finishedSetup');
    });

    Route::get('/setup/getNewAppKey', [
        'as' => 'getNewAppKey', 'uses' => 'SetupController@getNewAppKey',
    ]);

    Route::get('/setup/getPassport', [
        'as' => 'getPassport', 'uses' => 'SetupController@getPassport',
    ]);

    Route::get('/setup/getMegrate', [
        'as' => 'getMegrate', 'uses' => 'SetupController@getMegrate',
    ]);

    Route::post('/setup/step-3', [
        'as' => 'setupStep2', 'uses' => 'SetupController@setupStep2',
    ]);

    Route::post('/setup/step-4', [
        'as' => 'setupStep3', 'uses' => 'SetupController@setupStep3',
    ]);

    Route::post('/setup/step-5', [
        'as' => 'setupStep4', 'uses' => 'SetupController@setupStep4',
    ]);

    Route::post('/setup/lastStep', [
        'as' => 'lastStep', 'uses' => 'SetupController@lastStep',
    ]);

    Route::get('setup/lastStep', function () {
        return redirect('/setup', 301);
    });

} else {
    Route::any('/setup/{vue}', function () {
        abort(403);
    });
}

//------------------------------------------------------------------\\

// Protected: only works as /clear-cache?token=<CACHE_CLEAR_TOKEN from .env>.
// If CACHE_CLEAR_TOKEN is empty, the page is disabled entirely.
Route::get('/clear-cache', function (\Illuminate\Http\Request $request) {
    $secret = (string) config('app.cache_clear_token', '');
    if ($secret === '' || ! hash_equals($secret, (string) $request->query('token', ''))) {
        abort(404);
    }

    Artisan::call('cache:clear');
    Artisan::call('config:clear');
    Artisan::call('route:clear');
    Artisan::call('view:clear');
    Artisan::call('optimize:clear');

    $items = ['Application cache', 'Config cache', 'Route cache', 'Compiled views', 'Compiled / optimized files'];
    $list  = implode('', array_map(fn ($i) => "<li>$i</li>", $items));

    return response(<<<HTML
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Cache Cleared</title>
            <style>
                body { font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; background:#f4f6f9; margin:0; display:flex; min-height:100vh; align-items:center; justify-content:center; }
                .card { background:#fff; padding:40px 48px; border-radius:12px; box-shadow:0 8px 30px rgba(0,0,0,.08); text-align:center; max-width:420px; }
                .check { width:64px; height:64px; border-radius:50%; background:#e6f7ed; color:#1eaf5d; font-size:36px; line-height:64px; margin:0 auto 20px; }
                h1 { font-size:22px; color:#1f2d3d; margin:0 0 8px; }
                p { color:#6b7785; margin:0 0 20px; }
                ul { text-align:left; display:inline-block; color:#3b4757; padding-left:20px; margin:0 0 24px; }
                li { margin:6px 0; }
                a { display:inline-block; background:#2b6cb0; color:#fff; text-decoration:none; padding:10px 22px; border-radius:8px; font-size:14px; }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="check">&#10004;</div>
                <h1>Cache Cleared Successfully</h1>
                <p>All application caches have been cleared.</p>
                <ul>$list</ul>
                <a href="/">Back to Dashboard</a>
            </div>
        </body>
        </html>
    HTML);
});

//------------------------------------------------------------------\\

Route::get('/product_purchase_lists/{id}/print', 'ProductPurchaseListController@publicPrint')
    ->where('id', '[0-9]+');

Route::group(['middleware' => ['auth', 'Is_Active']], function () {

    Route::get('/login', function () {
        $installed = Storage::disk('public')->exists('installed');
        if ($installed === false) {
            return redirect('/setup');
        } else {
            return redirect('/login');
        }
    });


    Route::get('/{vue?}',
        function () {
            $installed = Storage::disk('public')->exists('installed');

            if ($installed === false) {
                return redirect('/setup');
            } else {
                return view('layouts.master');
            }
        })->where('vue', '^(?!api|setup|update|password|login|register).*$');


    });

    // there is no sign-up: logins are made by the owner in People > Users
    Auth::routes([
        'register' => false,
    ]);


//------------------------------------------------------------------\\

Route::group(['middleware' => ['auth', 'Is_Active']], function () {

    Route::get('/update', 'UpdateController@viewStep1');

    Route::get('/update/finish', function () {

        return view('update.finishedUpdate');
    });

    Route::post('/update/lastStep', [
        'as' => 'update_lastStep', 'uses' => 'UpdateController@lastStep',
    ]);

});


//------------------------------------------------------------------\\

