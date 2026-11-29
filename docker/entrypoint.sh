#!/bin/sh
set -e

if [ ! -f .env ] && [ -f .env.example ]; then
    cp .env.example .env
fi

if [ -z "$APP_KEY" ] && ! grep -q "^APP_KEY=base64:" .env 2>/dev/null; then
    php artisan key:generate --force
fi

php artisan storage:link --force || true

# Tunggu MySQL siap sebelum migrasi
until php -r "new PDO('mysql:host=' . getenv('DB_HOST') . ';port=' . (getenv('DB_PORT') ?: '3306') . ';dbname=' . getenv('DB_DATABASE'), getenv('DB_USERNAME'), getenv('DB_PASSWORD'));" >/dev/null 2>&1; do
    echo "Menunggu koneksi MySQL..."
    sleep 2
done

php artisan migrate --force

# Jalankan seeder sekali saat inisialisasi awal (bisa dipaksa ulang dengan RUN_SEEDER=true)
SEED_LOCK_FILE="storage/app/.seeded"
if [ ! -f "$SEED_LOCK_FILE" ] || [ "$RUN_SEEDER" = "true" ]; then
    echo "Menjalankan database seeder..."
    php artisan db:seed --force
    mkdir -p storage/app
    touch "$SEED_LOCK_FILE"
fi

php artisan config:cache || true
php artisan route:cache || true
php artisan view:cache || true
php artisan permission:cache-reset || true

chown -R www-data:www-data storage bootstrap/cache

exec "$@"