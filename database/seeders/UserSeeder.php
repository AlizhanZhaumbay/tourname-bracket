<?php

namespace Database\Seeders;

use App\Models\Player;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = collect([
            User::factory()->create(['username' => 'demo', 'email' => 'demo@example.com']),
            ...User::factory()->count(9)->create(),
        ]);

        $players = Player::query()->whereNotNull('team_id')->orderBy('id')->limit($users->count())->get();

        $users->each(fn (User $user, int $index) => $players[$index]->update(['user_id' => $user->id]));
    }
}
