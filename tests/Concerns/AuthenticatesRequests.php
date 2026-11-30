<?php

namespace Tests\Concerns;

use App\Models\User;

trait AuthenticatesRequests
{
    protected User $user;

    protected function setUpAuthenticatesRequests(): void
    {
        $this->user = User::factory()->create();
        $this->actingAs($this->user, 'api');
    }
}
