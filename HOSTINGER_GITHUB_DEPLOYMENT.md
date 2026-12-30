# Deploying Phone Wrap Gallery POS to Hostinger from GitHub

| | |
|---|---|
| Repository | `https://github.com/musab-afzal/phonewrapgallary.git` (currently **public**) |
| Branch | `main` |
| Domain | `https://phonewrapgallary.shop` |
| Hosting | Hostinger Business Web Hosting (shared) |
| Deploy directory | `public_html` (the repository root goes **directly** into it) |

> This file lives in the web root, but `.md` files are blocked from the web by `.htaccess`.

---

## 1. How this project is laid out (read this first)

This is **not** the standard Laravel layout. The web root is the repository root, and the Laravel
application lives in `system/`:

```
public_html/                 <- repository root = document root
├── index.php                <- the web entry point (loads system/vendor + system/bootstrap)
├── .htaccess                <- routes requests to index.php, blocks system/, dotfiles, backups
├── js/ css/ fonts/ images/  <- compiled frontend + uploads (images/ cannot run scripts)
├── assets_setup/ import/ audio/
└── system/                  <- Laravel app — NEVER reachable over HTTP (403)
    ├── .env                 <- you create this on the server (not in git)
    ├── vendor/              <- COMMITTED to git (production build, no dev packages) - no composer on the server
    ├── app/ config/ routes/ database/ resources/
    ├── storage/             <- must be writable
    └── bootstrap/cache/     <- must be writable
```

* There is **no `public/index.php` entry point** and you do **not** need to change Hostinger's
  document root. `public_path()` is bound to the repository root in `system/bootstrap/app.php`.
* `system/` is protected only by the root `.htaccess` (`RewriteRule ^system(/|$) - [F,L]`).
  **Always deploy `.htaccess`**, and verify the 403 checks in section 11.

---

## 2. Server requirements

**PHP 8.2** (hPanel → Websites → Manage → Advanced → **PHP Configuration**).
Do not use 8.3: the locked `ezyang/htmlpurifier` version only supports PHP ≤ 8.2.

`system/vendor/` is committed, so the server needs **no Composer and no SSH** to run the site.
When `composer.lock` changes, rebuild it on your computer before committing:

```bash
cd system
composer install --no-dev --optimize-autoloader --ignore-platform-reqs --no-scripts
rm -f bootstrap/cache/*.php && php artisan package:discover   # drop stale dev-provider caches
```

PHP extensions (all checked with `composer check-platform-reqs --lock --no-dev`); enable any that are
off in **PHP Configuration → PHP Extensions**:

`calendar`, `ctype`, `curl`, `dom`, `fileinfo`, `gd`, `iconv`, `json`, `libxml`, `mbstring`,
`openssl`, `pcre`, `pdo`, `pdo_mysql`, `simplexml`, `tokenizer`, `xml`, `xmlreader`, `xmlwriter`,
`zip`, `zlib`

Also needed: `exec()` and `mysqldump` (only for the daily database backup, section 9).

**Node.js is not needed on the server.** The compiled frontend (`js/`, `mix-manifest.json`) is
committed. This project uses **Laravel Mix**, not Vite.

---

## 3. Before the first deployment — protect the existing site

Hostinger's Git deployment requires an **empty** target directory. If `public_html` already contains
the live site, **do not delete anything until it is backed up**:

1. hPanel → **Files → Backups**, or File Manager → select `public_html` → **Compress**, then download it.
2. hPanel → **Databases → phpMyAdmin** → select the database → **Export** → download the `.sql`.
3. From the old site, keep a copy of these, which are **not in git**:
   * `system/.env` (reuse its `APP_KEY` and DB values)
   * `system/storage/oauth-private.key` and `system/storage/oauth-public.key`
     (reusing them keeps existing users logged in)
   * uploaded files: `images/avatar/`, `images/products/`, `images/brands/`, `images/leaves/`,
     `images/record_book/`, `images/dispatch_proofs/`
4. Only then empty `public_html` (or ask Hostinger to restore if anything goes wrong).

---

## 4. Connect GitHub in hPanel

hPanel → **Websites** → **Manage** (phonewrapgallary.shop) → **Advanced** → **Git**

| Field | Value |
|---|---|
| Repository | `https://github.com/musab-afzal/phonewrapgallary.git` |
| Branch | `main` |
| Directory | *leave empty* → deploys into `public_html` |

Click **Create**, then **Deploy**.

* **If you make the repository private:** use the SSH form of the URL,
  `git@github.com:musab-afzal/phonewrapgallary.git`. Copy the SSH key hPanel shows on the Git page into
  GitHub → repository → **Settings → Deploy keys** (read-only).
* **Optional auto-deploy:** enable **Auto Deployment** on the same page and add the webhook URL it
  shows in GitHub → repository → **Settings → Webhooks**.
* Never paste GitHub passwords or tokens into hPanel or into the repository.

---

## 5. Create `system/.env` on the server

Connect with SSH: hPanel → **Advanced → SSH Access** (Hostinger uses port **65002**).

```bash
cd ~/domains/phonewrapgallary.shop/public_html/system
cp .env.example .env
nano .env
```

Required values (no real secrets are stored in git):

| Variable | Value |
|---|---|
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` (**must** be false in production) |
| `APP_URL` | `https://phonewrapgallary.shop` |
| `APP_KEY` | the existing production key, or generate one (section 6) |
| `APP_TIMEZONE` | e.g. `"Asia/Karachi"` |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | from hPanel → **Databases → MySQL Databases** |
| `CACHE_DRIVER` / `SESSION_DRIVER` | `file` |
| `SESSION_SECURE_COOKIE` | `true` (requires HTTPS, section 10) |
| `QUEUE_CONNECTION` | `sync` (no queue worker needed) |
| `FILESYSTEM_DRIVER` | `local` |
| `MAIL_MAILER` / `MAIL_FROM_ADDRESS` / `MAIL_FROM_NAME` | SMTP details are set in the app: **Settings → Mail Settings** |
| `CACHE_CLEAR_TOKEN` | a random secret: `php -r "echo bin2hex(random_bytes(24));"` |
| `DUMP_PATH` | `mysqldump` |

`.env` stays inside `system/`, which is blocked from the web. Never move it into `public_html` itself
and never commit it.

---

## 6. Commands after each deployment

Run from `~/domains/phonewrapgallary.shop/public_html/system`:

```bash
php -v                                   # must show 8.2.x — if not, see the note below
# (no composer install: vendor/ comes with git)

# FIRST deployment only:
php artisan key:generate                 # ONLY if .env has no APP_KEY (skip when reusing the old key)
php artisan passport:keys                # ONLY if you did not copy the old oauth-*.key files

chmod -R 775 storage bootstrap/cache     # writable for PHP (755 also works on Hostinger)

php artisan migrate:status               # see section 7 before running migrate

php artisan config:cache
php artisan route:cache
php artisan view:cache
```

* **Note on the PHP version over SSH:** the PHP version the command line uses can differ from the
  website's version. If `php -v` is not 8.2, ask Hostinger support for the 8.2 binary path and use it
  for both `composer` and `artisan`.
* Do **not** run `php artisan storage:link`. Uploads are written to `public_html/images`, and the link
  would expose `system/storage/app/public/` (which holds database backups) to the web.
* Never run `migrate:fresh`, `migrate:reset`, `db:wipe` or `db:seed` on production: they **erase data**.
* The setup wizard is locked by `system/storage/app/public/installed` (committed). Do not delete that file.

---

## 7. Database

**First deployment, moving an existing database:** import the `.sql` export from section 3 with
phpMyAdmin → **Import**. All 159 migrations are already recorded in that data, so `migrate:status`
should show nothing pending.

**Later deployments that add migrations:**

```bash
php artisan migrate:status          # lists what is pending
# 1) take a phpMyAdmin export first (rollback point)
php artisan migrate --force         # applies ONLY pending migrations
```

---

## 8. Storage link

**Not needed and must not be created** (see section 6). The project stores no public files in
`storage/`.

---

## 9. Cron (scheduler) and queues

* **Queues:** not used (`QUEUE_CONNECTION=sync`), so no worker is needed.
* **Scheduler:** one task, `database:backup`, **daily at 02:00** (server time). It writes
  `system/storage/app/public/backup/backup-YYYY-MM-DD.sql`, keeps only the latest successful
  backup, and never deletes the previous one if the new dump fails.

hPanel → **Advanced → Cron Jobs** → **Custom**, run **every minute** (`* * * * *`):

```
/usr/bin/php /home/<hostinger-user>/domains/phonewrapgallary.shop/public_html/system/artisan schedule:run >/dev/null 2>&1
```

Replace `<hostinger-user>` with your hPanel username, and use the PHP 8.2 binary if `/usr/bin/php`
is a different version. Test the backup once by hand:

```bash
php artisan database:backup         # "Backup written: ..." or an error saying why it failed
```

If it fails because `exec()` or `mysqldump` is unavailable on your plan, leave the cron job off and
use hPanel's own database backups instead.

---

## 10. HTTPS

hPanel → **Security → SSL**: install the free SSL certificate and turn on **Force HTTPS**.
`SESSION_SECURE_COOKIE=true` means logins only work over HTTPS.

---

## 11. Final verification checklist

Website:

- [ ] `https://phonewrapgallary.shop/` redirects to `/login`, and the login page shows with styles and scripts
- [ ] Log in, then open Products and Sales: the stats cards and chart load
- [ ] Upload a product image: it saves and displays
- [ ] A made-up URL (e.g. `/does-not-exist`) redirects to `/login`, and no page ever shows a stack trace or file paths (debug is off)

These must return **403 Forbidden** (or 404):

- [ ] `https://phonewrapgallary.shop/system/.env`
- [ ] `https://phonewrapgallary.shop/system/composer.json`
- [ ] `https://phonewrapgallary.shop/system/storage/logs/laravel.log`
- [ ] `https://phonewrapgallary.shop/.git/config`
- [ ] `https://phonewrapgallary.shop/images/.htaccess`
- [ ] `https://phonewrapgallary.shop/HOSTINGER_GITHUB_DEPLOYMENT.md`
- [ ] `https://phonewrapgallary.shop/setup` (setup wizard locked)
- [ ] `https://phonewrapgallary.shop/clear-cache` (404 without the token)

Server:

- [ ] `php artisan --version` prints `Laravel Framework 8.83.27`
- [ ] `php artisan migrate:status`: nothing pending
- [ ] `php artisan database:backup` succeeds, or the cron job is left disabled
- [ ] The cron job is listed in hPanel; the next day a backup file exists

---

## 12. Updating the site later

1. Commit and push to `main` from your computer.
2. hPanel → Git → **Deploy** (or wait for auto-deploy).
3. If `composer.lock` changed, rebuild `system/vendor/` locally first (section 2) and commit it. On
   the server (SSH optional): check `migrate:status`, back up and migrate if needed, then
   `config:cache`, `route:cache`, `view:cache`.

Frontend changes are built **locally**, then committed:

```bash
cd system
npm install                     # once
npm run build                   # = mix --production, outputs to system/public/
cp -r public/js/. ../js/        # the site serves the ROOT js/ folder
cp public/mix-manifest.json ../mix-manifest.json
```

---

## 13. Rollback

**Code:** never force-push. Undo a bad release with a new commit:

```bash
git revert <bad-commit-sha>     # on your computer
git push origin main
```

Then hPanel → Git → **Deploy**, and on the server:

```bash
cd ~/domains/phonewrapgallary.shop/public_html/system
php artisan optimize:clear
php artisan config:cache && php artisan route:cache && php artisan view:cache
```

**Database:** restore the phpMyAdmin export you took before migrating (phpMyAdmin → Import).
Restore the database **before** the code if the bad release included a migration.

**Everything:** restore the `public_html` backup from section 3 (hPanel → Files → Backups).

---

## 14. Known issues (not blocking deployment)

* `system/routes/api.php` line 158 points to `hrm\EmployeeSessionController@attendance_by_employee`, which
  does not exist. That one endpoint returns an error, and `php artisan route:list` fails. `route:cache`
  and the rest of the app work.
* `composer audit` reports known vulnerabilities in locked dependencies (Laravel 8 is end-of-life).
  Plan a dependency update and test it before deploying.
* SMS sending (Twilio/Nexmo) reads its credentials with `env()` inside controllers. After
  `config:cache` (which the app also runs when settings are saved), those values are empty. If you use
  SMS, those calls need moving to `config()`.
