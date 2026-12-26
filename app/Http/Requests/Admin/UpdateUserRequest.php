<?php

namespace App\Http\Requests\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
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
        $user = $this->routeUser();
        $hasStudentProfile = $user->role === UserRole::Murid
            && $user->studentProfile()->exists();
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user),
            ],
            ...IdentityRules::formats(),
        ];

        array_push(
            $rules['nip'],
            Rule::unique('teacher_profiles', 'nip')->ignore($user->id, 'user_id'),
        );
        array_push(
            $rules['nis'],
            Rule::requiredIf($hasStudentProfile),
            'required_with:nisn,major',
            Rule::unique('student_profiles', 'nis')->ignore($user->id, 'user_id'),
        );
        array_push(
            $rules['nisn'],
            Rule::requiredIf($hasStudentProfile),
            'required_with:nis,major',
            Rule::unique('student_profiles', 'nisn')->ignore($user->id, 'user_id'),
        );

        return $rules;
    }

    public function authorize(): bool
    {
        Gate::authorize('update', $this->routeUser());

        return true;
    }

    private function routeUser(): User
    {
        $user = $this->route('user');
        if (! ($user instanceof User)) {
            abort(404);
        }

        return $user;
    }
}
