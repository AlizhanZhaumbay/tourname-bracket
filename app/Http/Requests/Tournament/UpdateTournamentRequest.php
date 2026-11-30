<?php

namespace App\Http\Requests\Tournament;

use App\Models\Tournament;
use Illuminate\Validation\Rule;

class UpdateTournamentRequest extends StoreTournamentRequest
{
    public function rules(): array
    {
        $required = $this->isMethod('PUT') ? 'required' : 'sometimes';
        $present = $this->isMethod('PUT') ? 'present' : 'sometimes';

        return [
            'name' => [$required, 'required', 'string', 'max:100'],
            'game' => [$required, 'required', 'string', 'max:50'],
            'max_teams' => [$required, 'required', 'integer', Rule::in(Tournament::ALLOWED_SIZES)],
            'starts_at' => [$present, 'nullable', 'date'],
        ];
    }
}
