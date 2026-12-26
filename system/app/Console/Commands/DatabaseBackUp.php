<?php



namespace App\Console\Commands;

use Illuminate\Console\Command;
use Carbon\Carbon;



class DatabaseBackUp extends Command

{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */

    protected $signature = 'database:backup';



    /**
     * The console command description.
     *
     * @var string
     */

    protected $description = 'Command description';



    /**
     * Create a new command instance.
     *
     * @return void
     */

    public function __construct()

    {
        parent::__construct();
    }



    /**
     * Execute the console command.
     *
     * @return int
     */

    public function handle()
    {
        // Credentials come from config(), so this keeps working after `config:cache`.
        $db  = config('database.connections.' . config('database.default'));
        $dir = storage_path('app/public/backup');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $filename = 'backup-' . Carbon::now()->format('Y-m-d') . '.sql';
        $target   = $dir . DIRECTORY_SEPARATOR . $filename;
        $tmp      = $target . '.part';

        // Every value is shell-escaped: a password containing ' ; $ etc. can no longer break the command.
        $command = sprintf(
            '%s --user=%s --password=%s --host=%s --port=%s %s > %s',
            escapeshellarg(config('app.dump_path', 'mysqldump')),
            escapeshellarg((string) $db['username']),
            escapeshellarg((string) $db['password']),
            escapeshellarg((string) $db['host']),
            escapeshellarg((string) ($db['port'] ?? 3306)),
            escapeshellarg((string) $db['database']),
            escapeshellarg($tmp)
        );

        $output = null;
        $returnVar = null;
        exec($command, $output, $returnVar);

        if ($returnVar !== 0 || ! is_file($tmp) || filesize($tmp) === 0) {
            @unlink($tmp);
            $this->error('Database backup failed (mysqldump exit code ' . var_export($returnVar, true) . '). Previous backup kept.');
            return 1;
        }

        // Only now that the new dump succeeded, replace the old backups.
        foreach (glob($dir . DIRECTORY_SEPARATOR . '*.sql') as $old) {
            @unlink($old);
        }
        rename($tmp, $target);

        $this->info('Backup written: ' . $filename);
        return 0;
    }

}