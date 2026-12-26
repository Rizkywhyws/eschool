<?php

namespace App\Http\Requests\Admin;

class IdentityRules
{
    /**
     * @return array<string, list<string>>
     */
    public static function formats(string $prefix = ''): array
    {
        return [
            "{$prefix}nip" => ['nullable', 'digits:18'],
            "{$prefix}nis" => ['nullable', 'string', 'max:20'],
            "{$prefix}nisn" => ['nullable', 'digits:10'],
            "{$prefix}phone" => ['nullable', 'string', 'max:20'],
            "{$prefix}address" => ['nullable', 'string', 'max:255'],
            "{$prefix}major" => ['nullable', 'string', 'max:100'],
        ];
    }
}
