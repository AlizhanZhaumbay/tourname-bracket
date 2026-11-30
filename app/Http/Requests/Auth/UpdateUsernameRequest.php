<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUsernameRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'username' => [
                'required', 'string', 'between:3,30', 'regex:/^[A-Za-z0-9_.-]+$/',
                Rule::unique('users', 'username')->ignore($this->user()),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'username.regex' => 'The username may only contain letters, digits, dots, dashes and underscores.',
        ];
    }
}
