<?php

namespace Database\Seeders;

use App\Models\Team;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (Team::query()->exists()) {
            $this->command?->info('Database already has data, skipping seeding.');

            return;
        }

        $this->call([
            TeamSeeder::class,
            UserSeeder::class,
            TournamentSeeder::class,
        ]);
    }
}
