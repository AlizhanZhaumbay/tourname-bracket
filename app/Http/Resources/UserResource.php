<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public const array JSON_STRUCTURE = ['id', 'username', 'email', 'created_at', 'updated_at'];

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'username' => $this->username,
            'email' => $this->email,
            'player' => new PlayerResource($this->whenLoaded('player')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
