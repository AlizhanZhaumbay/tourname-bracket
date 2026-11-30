FROM php:8.4-cli-alpine

RUN apk add --no-cache postgresql-dev libzip-dev unzip \
    && docker-php-ext-install pdo_pgsql zip \
    && apk del postgresql-dev \
    && apk add --no-cache libpq

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-autoloader

COPY . .
RUN composer dump-autoload --optimize \
    && chmod +x docker/backend/entrypoint.sh

ENV PHP_CLI_SERVER_WORKERS=4
EXPOSE 8000

ENTRYPOINT ["docker/backend/entrypoint.sh"]
