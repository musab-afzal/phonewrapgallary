<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

class CleanUserData extends Command
{
    protected $signature = 'app:clean-user-data
        {--force : Run the cleanup without interactive confirmation}
        {--dry-run : Show what would be cleaned without deleting data}';

    protected $description = 'Delete user-created data and return the application to a clean default state.';

    private $truncateTables = [
        'adjustment_details',
        'adjustments',
        'attendances',
        'brands',
        'categories',
        'companies',
        'departments',
        'designations',
        'employee_accounts',
        'employee_experiences',
        'employees',
        'expense_categories',
        'expenses',
        'holidays',
        'leave_types',
        'leaves',
        'oauth_access_tokens',
        'oauth_auth_codes',
        'oauth_refresh_tokens',
        'office_shifts',
        'password_resets',
        'payment_purchase_returns',
        'payment_purchases',
        'payment_sale_returns',
        'payment_sales',
        'payment_with_credit_card',
        'product_variants',
        'product_warehouse',
        'products',
        'providers',
        'purchase_details',
        'purchase_return_details',
        'purchase_returns',
        'purchases',
        'quotation_details',
        'quotations',
        'sale_details',
        'sale_return_details',
        'sale_returns',
        'sales',
        'sessions',
        'shipments',
        'transfer_details',
        'transfers',
        'units',
        'user_warehouse',
    ];

    private $singleDefaultTables = [
        'users' => [1],
        'clients' => [1],
        'currencies' => [1],
        'servers' => [1],
        'settings' => [1],
        'pos_settings' => [1],
        'warehouses' => [1],
    ];

    private $systemTables = [
        'migrations',
        'oauth_clients',
        'oauth_personal_access_clients',
        'roles',
        'permissions',
        'permission_role',
        'sms_gateway',
        'sms_messages',
        'email_messages',
    ];

    private $defaultSeeders = [
        'ClientSeeder',
        'CurrencySeeder',
        'SettingSeeder',
        'ServerSeeder',
        'PermissionsSeeder',
        'RoleSeeder',
        'UserSeeder',
        'UserRoleSeeder',
        'PermissionRoleSeeder',
        'Warehouse',
    ];

    public function handle()
    {
        $dryRun = (bool) $this->option('dry-run');

        if (!$dryRun && !$this->option('force')) {
            if (!$this->confirm('This will permanently delete user-created data. Continue?')) {
                $this->warn('Cleanup cancelled.');
                return 1;
            }
        }

        $this->info($dryRun ? 'Dry run: no data will be changed.' : 'Cleaning user-created data...');
        $this->reportPlannedChanges();

        if ($dryRun) {
            return 0;
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        try {
            $this->truncateUserTables();
            $this->trimDefaultTables();
            $this->ensureDefaultSeedData();
            $this->normalizeDefaultRows();
            $this->resetAutoIncrements();
        } finally {
            DB::statement('SET FOREIGN_KEY_CHECKS=1');
        }

        $this->removeUploadedFiles();
        $this->clearRuntimeCaches();

        $this->info('User-created data cleanup completed.');
        return 0;
    }

    private function reportPlannedChanges()
    {
        foreach ($this->truncateTables as $table) {
            if ($this->tableExists($table)) {
                $this->line("truncate {$table}: ".$this->tableCount($table).' rows');
            }
        }

        foreach ($this->singleDefaultTables as $table => $ids) {
            if ($this->tableExists($table)) {
                $keep = implode(',', $ids);
                $deleteCount = DB::table($table)->whereNotIn('id', $ids)->count();
                $this->line("preserve {$table} id {$keep}; delete {$deleteCount} rows");
            }
        }

        foreach ($this->systemTables as $table) {
            if ($this->tableExists($table)) {
                $this->line("preserve {$table}: ".$this->tableCount($table).' rows');
            }
        }
    }

    private function truncateUserTables()
    {
        foreach ($this->truncateTables as $table) {
            if ($this->tableExists($table)) {
                DB::table($table)->truncate();
            }
        }
    }

    private function trimDefaultTables()
    {
        foreach ($this->singleDefaultTables as $table => $ids) {
            if ($this->tableExists($table)) {
                DB::table($table)->whereNotIn('id', $ids)->delete();
            }
        }

        if ($this->tableExists('role_user')) {
            DB::table('role_user')->truncate();
        }
    }

    private function ensureDefaultSeedData()
    {
        foreach ($this->defaultSeeders as $seeder) {
            if ($this->shouldRunSeeder($seeder)) {
                $this->callSilent('db:seed', ['--class' => '\\'.$seeder, '--force' => true]);
            }
        }

        if ($this->tableExists('role_user') && DB::table('role_user')->count() === 0) {
            DB::table('role_user')->insert([
                'id' => 1,
                'user_id' => 1,
                'role_id' => 1,
            ]);
        }

        $this->ensureSmsGateways();
    }

    private function shouldRunSeeder($seeder)
    {
        $table = [
            'ClientSeeder' => 'clients',
            'CurrencySeeder' => 'currencies',
            'SettingSeeder' => 'settings',
            'ServerSeeder' => 'servers',
            'PermissionsSeeder' => 'permissions',
            'RoleSeeder' => 'roles',
            'UserSeeder' => 'users',
            'UserRoleSeeder' => 'role_user',
            'PermissionRoleSeeder' => 'permission_role',
            'Warehouse' => 'warehouses',
        ][$seeder];

        return $this->tableExists($table) && DB::table($table)->count() === 0;
    }

    private function normalizeDefaultRows()
    {
        $this->updateIfExists('users', 1, [
            'role_id' => 1,
            'statut' => 1,
            'is_all_warehouses' => 1,
            'avatar' => 'no_avatar.png',
            'deleted_at' => null,
        ]);

        $this->updateIfExists('clients', 1, [
            'user_id' => 1,
            'deleted_at' => null,
        ]);

        $this->updateIfExists('warehouses', 1, [
            'user_id' => 1,
            'deleted_at' => null,
        ]);

        $this->updateIfExists('settings', 1, [
            'user_id' => 1,
            'currency_id' => 1,
            'client_id' => 1,
            'warehouse_id' => null,
            'sms_gateway' => 1,
            'logo' => 'logo-default.png',
            'deleted_at' => null,
        ]);

        $this->updateIfExists('pos_settings', 1, [
            'user_id' => 1,
            'deleted_at' => null,
        ]);

        $this->updateIfExists('currencies', 1, [
            'deleted_at' => null,
        ]);
    }

    private function ensureSmsGateways()
    {
        if (!$this->tableExists('sms_gateway')) {
            return;
        }

        DB::table('sms_gateway')->updateOrInsert(
            ['id' => 1],
            ['title' => 'twilio', 'deleted_at' => null]
        );

        DB::table('sms_gateway')->updateOrInsert(
            ['id' => 2],
            ['title' => 'nexmo', 'deleted_at' => null]
        );
    }

    private function updateIfExists($table, $id, array $values)
    {
        if (!$this->tableExists($table) || !Schema::hasColumn($table, 'id')) {
            return;
        }

        if (!DB::table($table)->where('id', $id)->exists()) {
            return;
        }

        $filtered = [];
        foreach ($values as $column => $value) {
            if (Schema::hasColumn($table, $column)) {
                $filtered[$column] = $value;
            }
        }

        if ($filtered) {
            DB::table($table)->where('id', $id)->update($filtered);
        }
    }

    private function resetAutoIncrements()
    {
        $tables = array_unique(array_merge(
            $this->truncateTables,
            array_keys($this->singleDefaultTables),
            ['role_user']
        ));

        foreach ($tables as $table) {
            if (!$this->tableExists($table) || !$this->hasAutoIncrementId($table)) {
                continue;
            }

            $nextId = (int) DB::table($table)->max('id') + 1;
            $nextId = max($nextId, 1);
            DB::statement('ALTER TABLE '.$this->quoteIdentifier($table).' AUTO_INCREMENT = '.$nextId);
        }
    }

    private function removeUploadedFiles()
    {
        $this->cleanDirectory(public_path('images/products'), ['no-image.png']);
        $this->cleanDirectory(public_path('images/brands'), ['no-image.png']);
        $this->cleanDirectory(public_path('images/avatar'), ['no_avatar.png']);
        $this->cleanDirectory(public_path('images/leaves'), ['no-image.png']);
        $this->cleanDirectory(storage_path('app/public'), ['.gitignore', 'installed', 'backup']);
        $this->cleanDirectory(storage_path('app'), ['.gitignore', 'public']);
    }

    private function cleanDirectory($directory, array $keepNames)
    {
        if (!File::isDirectory($directory)) {
            return;
        }

        foreach (File::files($directory) as $file) {
            if (!in_array($file->getFilename(), $keepNames)) {
                File::delete($file->getPathname());
            }
        }

        foreach (File::directories($directory) as $childDirectory) {
            if (!in_array(basename($childDirectory), $keepNames)) {
                File::deleteDirectory($childDirectory);
            }
        }
    }

    private function clearRuntimeCaches()
    {
        foreach (['cache:clear', 'view:clear', 'route:clear', 'config:clear'] as $command) {
            Artisan::call($command);
        }
    }

    private function tableExists($table)
    {
        return Schema::hasTable($table);
    }

    private function tableCount($table)
    {
        return DB::table($table)->count();
    }

    private function hasAutoIncrementId($table)
    {
        $columns = DB::select('SHOW COLUMNS FROM '.$this->quoteIdentifier($table).' LIKE "id"');

        if (!$columns) {
            return false;
        }

        $column = (array) $columns[0];
        return isset($column['Extra']) && stripos($column['Extra'], 'auto_increment') !== false;
    }

    private function quoteIdentifier($identifier)
    {
        return '`'.str_replace('`', '``', $identifier).'`';
    }
}
