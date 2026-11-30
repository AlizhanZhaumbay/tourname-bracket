<?php

namespace App\Services;

use App\Models\User;

class AccountService
{
    public function registerUser(array $attributes): User
    {
        return User::query()->create($attributes);
    }

    public function updateUsername(User $user, string $username): User
    {
        $user->update(['username' => $username]);

        return $user->refresh();
    }

    public function changePassword(User $user, string $password): void
    {
        $user->update(['password' => $password]);
    }
}
