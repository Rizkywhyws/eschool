<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower(trim($this->input('email')))]);
        }
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(['guru', 'murid'])],
            ...IdentityRules::formats(),
        ];

        array_push($rules['nip'], 'unique:teacher_profiles,nip');
        array_push($rules['nis'], 'required_if:role,murid', 'unique:student_profiles,nis');
        array_push($rules['nisn'], 'required_if:role,murid', 'unique:student_profiles,nisn');

        return $rules;
    }

    public function authorize(): bool
    {
        Gate::authorize('create', User::class);

        return true;
    }
}
