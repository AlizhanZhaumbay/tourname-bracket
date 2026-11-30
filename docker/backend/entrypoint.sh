#!/bin/sh
set -e

[ -f .env ] || cp .env.example .env

grep -q '^APP_KEY=base64' .env || php artisan key:generate --force
grep -q '^JWT_SECRET=.\+' .env || php artisan jwt:secret --force

php artisan package:discover --ansi
php artisan config:clear

until php -r 'new PDO("pgsql:host=".getenv("DB_HOST").";port=".getenv("DB_PORT").";dbname=".getenv("DB_DATABASE"), getenv("DB_USERNAME"), getenv("DB_PASSWORD"));' >/dev/null 2>&1; do
  echo "Waiting for the database..."
  sleep 2
done

php artisan migrate --force
php artisan db:seed --force

exec php artisan serve --host=0.0.0.0 --port=8000 --no-reload
