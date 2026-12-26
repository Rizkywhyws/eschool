<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rule;

class UserImportRules
{
    /**
     * @return array<string, list<mixed>>
     */
    public static function rules(int $maxRows): array
    {
        $rules = [
            'users' => [
                'required',
                'array',
                'min:1',
                'max:'.$maxRows,
            ],
            'users.*' => [
                'required',
                'array:name,email,role,nip,nis,nisn,phone,address,major',
            ],
            'users.*.name' => [
                'required',
                'string',
                'max:255',
            ],
            'users.*.email' => [
                'required',
                'email',
                'max:255',
                'distinct:ignore_case',
                'unique:users,email',
            ],
            'users.*.role' => [
                'required',
                Rule::in(['guru', 'murid']),
            ],
            ...IdentityRules::formats('users.*.'),
        ];

        array_push(
            $rules['users.*.nip'],
            'distinct',
            'unique:teacher_profiles,nip',
        );

        array_push(
            $rules['users.*.nis'],
            'required_if:users.*.role,murid',
            'distinct',
            'unique:student_profiles,nis',
        );

        array_push(
            $rules['users.*.nisn'],
            'required_if:users.*.role,murid',
            'distinct',
            'unique:student_profiles,nisn',
        );

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public static function attributes(): array
    {
        return collect([
            'name',
            'email',
            'nip',
            'nis',
            'nisn',
            'phone',
            'address',
            'major',
        ])->mapWithKeys(
            fn ($field) => ["users.*.{$field}" => strtoupper($field)],
        )->all();
    }
}
