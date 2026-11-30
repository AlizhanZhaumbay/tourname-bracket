<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UpdateUsernameRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AccountService;
use Illuminate\Support\Facades\Auth;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    public function __construct(
        private readonly AccountService $accounts,
    ) {}

    public function register(RegisterRequest $request)
    {
        $user = $this->accounts->registerUser($request->validated());

        return $this->tokenResponse($user, $this->guard()->login($user))
            ->setStatusCode(201)
            ->header('Location', route('auth.me'));
    }

    public function login(LoginRequest $request)
    {
        $token = $this->guard()->attempt($request->validated());

        if (! $token) {
            return response()->json(['message' => 'Invalid email or password.'], 401);
        }

        return $this->tokenResponse($this->guard()->user(), $token);
    }

    public function logout()
    {
        $this->guard()->logout();

        return response()->noContent();
    }

    public function me()
    {
        return new UserResource($this->guard()->user()->load('player.team'));
    }

    public function updateUsername(UpdateUsernameRequest $request)
    {
        $user = $this->accounts->updateUsername($this->guard()->user(), $request->string('username')->toString());

        return new UserResource($user->load('player.team'));
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        $this->accounts->changePassword($this->guard()->user(), $request->string('password')->toString());

        return response()->noContent();
    }

    private function tokenResponse(User $user, string $token)
    {
        return (new UserResource($user->load('player.team')))
            ->additional(['token' => [
                'access_token' => $token,
                'token_type' => 'bearer',
                'expires_in' => $this->guard()->factory()->getTTL() * 60,
            ]])
            ->response();
    }

    private function guard(): JWTGuard
    {
        return Auth::guard('api');
    }
}
