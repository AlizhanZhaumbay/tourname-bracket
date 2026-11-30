<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BracketController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\PlayerController;
use App\Http\Controllers\StandingsController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TeamMatchController;
use App\Http\Controllers\TeamPlayerController;
use App\Http\Controllers\TournamentController;
use App\Http\Controllers\TournamentMatchController;
use App\Http\Controllers\TournamentTeamController;
use App\Models\GameMatch;
use Illuminate\Support\Facades\Route;

Route::model('match', GameMatch::class);
Route::patterns(array_fill_keys(['team', 'player', 'tournament', 'match'], '[0-9]{1,18}'));

Route::prefix('auth')->name('auth.')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->name('register');
    Route::post('login', [AuthController::class, 'login'])->name('login');

    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('me', [AuthController::class, 'me'])->name('me');
        Route::patch('me', [AuthController::class, 'updateUsername'])->name('me.update');
        Route::put('me/password', [AuthController::class, 'changePassword'])->name('me.password');
    });
});

Route::get('teams', [TeamController::class, 'index'])->name('teams.index');
Route::get('teams/{team}', [TeamController::class, 'show'])->name('teams.show');
Route::get('teams/{team}/players', [TeamPlayerController::class, 'index'])->name('teams.players.index');
Route::get('teams/{team}/matches', [TeamMatchController::class, 'index'])->name('teams.matches.index');

Route::get('players', [PlayerController::class, 'index'])->name('players.index');
Route::get('players/{player}', [PlayerController::class, 'show'])->name('players.show');

Route::get('tournaments', [TournamentController::class, 'index'])->name('tournaments.index');
Route::get('tournaments/{tournament}', [TournamentController::class, 'show'])->name('tournaments.show');
Route::get('tournaments/{tournament}/teams', [TournamentTeamController::class, 'index'])->name('tournaments.teams.index');
Route::get('tournaments/{tournament}/bracket', [BracketController::class, 'show'])->name('tournaments.bracket.show');
Route::get('tournaments/{tournament}/matches', [TournamentMatchController::class, 'index'])->name('tournaments.matches.index');
Route::get('tournaments/{tournament}/standings', StandingsController::class)->name('tournaments.standings');

Route::get('matches/{match}', [MatchController::class, 'show'])->name('matches.show');

Route::middleware('auth:api')->group(function () {
    Route::post('teams', [TeamController::class, 'store'])->name('teams.store');
    Route::match(['put', 'patch'], 'teams/{team}', [TeamController::class, 'update'])->name('teams.update');
    Route::delete('teams/{team}', [TeamController::class, 'destroy'])->name('teams.destroy');
    Route::post('teams/{team}/players', [TeamPlayerController::class, 'store'])->name('teams.players.store');

    Route::match(['put', 'patch'], 'players/{player}', [PlayerController::class, 'update'])->name('players.update');
    Route::delete('players/{player}', [PlayerController::class, 'destroy'])->name('players.destroy');

    Route::post('tournaments', [TournamentController::class, 'store'])->name('tournaments.store');
    Route::match(['put', 'patch'], 'tournaments/{tournament}', [TournamentController::class, 'update'])->name('tournaments.update');
    Route::delete('tournaments/{tournament}', [TournamentController::class, 'destroy'])->name('tournaments.destroy');
    Route::post('tournaments/{tournament}/teams', [TournamentTeamController::class, 'store'])->name('tournaments.teams.store');
    Route::delete('tournaments/{tournament}/teams/{team}', [TournamentTeamController::class, 'destroy'])->name('tournaments.teams.destroy');
    Route::post('tournaments/{tournament}/bracket', [BracketController::class, 'store'])->name('tournaments.bracket.store');
    Route::delete('tournaments/{tournament}/bracket', [BracketController::class, 'destroy'])->name('tournaments.bracket.destroy');

    Route::match(['put', 'patch'], 'matches/{match}', [MatchController::class, 'update'])->name('matches.update');
    Route::put('matches/{match}/result', [MatchController::class, 'result'])->name('matches.result');
});
