<?php

namespace App\Http\Requests\Team;

use Illuminate\Validation\Rule;

class UpdateTeamRequest extends StoreTeamRequest
{
    public function rules(): array
    {
        $team = $this->route('team');
        $required = $this->isMethod('PUT') ? 'required' : 'sometimes';
        $present = $this->isMethod('PUT') ? 'present' : 'sometimes';

        return [
            'name' => [$required, 'required', 'string', 'max:50', Rule::unique('teams', 'name')->ignore($team)],
            'tag' => [$required, 'required', 'string', 'between:2,5', 'regex:/^[A-Z0-9]+$/', Rule::unique('teams', 'tag')->ignore($team)],
            'country' => [$present, 'nullable', 'string', 'size:2', 'regex:/^[A-Z]{2}$/'],
        ];
    }
}
