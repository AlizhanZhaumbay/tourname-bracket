<?php

namespace App\Http\Requests\Player;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlayerRequest extends FormRequest
{
    public function rules(): array
    {
        $player = $this->route('player');
        $required = $this->isMethod('PUT') ? 'required' : 'sometimes';
        $present = $this->isMethod('PUT') ? 'present' : 'sometimes';

        return [
            'team_id' => [$present, 'nullable', 'integer', 'exists:teams,id'],
            'nickname' => [$required, 'required', 'string', 'max:30', Rule::unique('players', 'nickname')->ignore($player)],
            'full_name' => [$present, 'nullable', 'string', 'max:100'],
            'role' => [$present, 'nullable', 'string', 'max:30'],
        ];
    }
}
