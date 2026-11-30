<?php

namespace Tests\Feature\Api;

use App\Models\GameMatch;
use App\Models\Player;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ProtectedRoutesTest extends TestCase
{
    use RefreshDatabase;

    public static function writeRoutes(): array
    {
        return [
            ['POST', '/api/teams'],
            ['PUT', '/api/teams/1'],
            ['PATCH', '/api/teams/1'],
            ['DELETE', '/api/teams/1'],
            ['POST', '/api/teams/1/players'],
            ['PUT', '/api/players/1'],
            ['PATCH', '/api/players/1'],
            ['DELETE', '/api/players/1'],
            ['POST', '/api/tournaments'],
            ['PUT', '/api/tournaments/1'],
            ['PATCH', '/api/tournaments/1'],
            ['DELETE', '/api/tournaments/1'],
            ['POST', '/api/tournaments/1/teams'],
            ['DELETE', '/api/tournaments/1/teams/1'],
            ['POST', '/api/tournaments/1/bracket'],
            ['DELETE', '/api/tournaments/1/bracket'],
            ['PUT', '/api/matches/1'],
            ['PATCH', '/api/matches/1'],
            ['PUT', '/api/matches/1/result'],
            ['POST', '/api/auth/logout'],
            ['PATCH', '/api/auth/me'],
            ['PUT', '/api/auth/me/password'],
        ];
    }

    #[Test]
    #[DataProvider('writeRoutes')]
    public function write_routes_require_authentication(string $method, string $uri): void
    {
        $this->json($method, $uri)
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    #[Test]
    public function write_routes_return_json_401_without_accept_header(): void
    {
        $this->post('/api/teams', ['name' => 'X'])
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    #[Test]
    public function read_routes_are_public(): void
    {
        $team = Team::factory()->create();
        $player = Player::factory()->create();
        $tournament = Tournament::factory()->create();
        $match = GameMatch::factory()->create();

        foreach ([
            '/api/teams', "/api/teams/{$team->id}", "/api/teams/{$team->id}/players", "/api/teams/{$team->id}/matches",
            '/api/players', "/api/players/{$player->id}",
            '/api/tournaments', "/api/tournaments/{$tournament->id}", "/api/tournaments/{$tournament->id}/teams",
            "/api/tournaments/{$tournament->id}/matches", "/api/tournaments/{$tournament->id}/standings",
            "/api/matches/{$match->id}",
        ] as $uri) {
            $this->getJson($uri)->assertOk();
        }
    }

    #[Test]
    public function a_real_jwt_token_unlocks_write_routes(): void
    {
        User::factory()->create(['email' => 'demo@example.com']);
        $token = $this->postJson('/api/auth/login', ['email' => 'demo@example.com', 'password' => 'password'])
            ->json('token.access_token');

        $this->withToken($token)
            ->postJson('/api/teams', ['name' => 'Token Team', 'tag' => 'TKN'])
            ->assertCreated();
    }
}
