<?php

namespace Tests\Feature\Api;

use App\Http\Resources\UserResource;
use App\Models\Player;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function login(string $email = 'demo@example.com', string $password = 'password'): string
    {
        return $this->postJson('/api/auth/login', ['email' => $email, 'password' => $password])
            ->assertOk()
            ->json('token.access_token');
    }

    #[Test]
    public function it_registers_a_user_and_returns_a_token(): void
    {
        $this->postJson('/api/auth/register', [
            'username' => 'newbie',
            'email' => 'newbie@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])
            ->assertCreated()
            ->assertJsonStructure(['data' => UserResource::JSON_STRUCTURE, 'token' => ['access_token', 'token_type', 'expires_in']])
            ->assertJsonPath('data.username', 'newbie')
            ->assertJsonPath('token.token_type', 'bearer')
            ->assertJsonMissingPath('data.password');

        $this->assertTrue(Hash::check('secret123', User::query()->firstWhere('username', 'newbie')->password));
    }

    #[Test]
    public function it_validates_registration(): void
    {
        User::factory()->create(['username' => 'taken', 'email' => 'taken@example.com']);

        $this->postJson('/api/auth/register', [
            'username' => 'taken',
            'email' => 'taken@example.com',
            'password' => 'short',
            'password_confirmation' => 'other',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['username', 'email', 'password']);
    }

    #[Test]
    public function it_logs_in_with_valid_credentials(): void
    {
        User::factory()->create(['email' => 'demo@example.com']);

        $this->postJson('/api/auth/login', ['email' => 'demo@example.com', 'password' => 'password'])
            ->assertOk()
            ->assertJsonPath('data.email', 'demo@example.com')
            ->assertJsonStructure(['token' => ['access_token']]);
    }

    #[Test]
    public function it_rejects_invalid_credentials(): void
    {
        User::factory()->create(['email' => 'demo@example.com']);

        $this->postJson('/api/auth/login', ['email' => 'demo@example.com', 'password' => 'wrong-password'])
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Invalid email or password.']);
    }

    #[Test]
    public function me_returns_the_current_user_with_linked_player(): void
    {
        $user = User::factory()->create(['email' => 'demo@example.com']);
        $player = Player::factory()->create(['user_id' => $user->id]);

        $this->withToken($this->login())
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.player.id', $player->id)
            ->assertJsonPath('data.player.team.id', $player->team_id);
    }

    #[Test]
    public function me_requires_a_valid_token(): void
    {
        $this->getJson('/api/auth/me')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);

        $this->withToken('not-a-jwt')->getJson('/api/auth/me')->assertUnauthorized();
    }

    #[Test]
    public function it_updates_the_username(): void
    {
        User::factory()->create(['email' => 'demo@example.com', 'username' => 'old_name']);
        User::factory()->create(['username' => 'taken']);
        $token = $this->login();

        $this->withToken($token)->patchJson('/api/auth/me', ['username' => 'taken'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('username');

        $this->withToken($token)->patchJson('/api/auth/me', ['username' => 'new_name'])
            ->assertOk()
            ->assertJsonPath('data.username', 'new_name');
    }

    #[Test]
    public function it_changes_the_password(): void
    {
        User::factory()->create(['email' => 'demo@example.com']);
        $token = $this->login();

        $this->withToken($token)->putJson('/api/auth/me/password', [
            'current_password' => 'wrong',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertUnprocessable()->assertJsonValidationErrors('current_password');

        $this->withToken($token)->putJson('/api/auth/me/password', [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertNoContent();

        $this->postJson('/api/auth/login', ['email' => 'demo@example.com', 'password' => 'password'])->assertUnauthorized();
        $this->login(password: 'new-password');
    }

    #[Test]
    public function logout_invalidates_the_token(): void
    {
        User::factory()->create(['email' => 'demo@example.com']);
        $token = $this->login();

        $this->withToken($token)->postJson('/api/auth/logout')->assertNoContent();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }
}
