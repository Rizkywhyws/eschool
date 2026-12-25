<?php

namespace App\Actions\Users;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Arr;

class SaveUserProfile
{
    public function createForNewUser(User $user, array $data): void
    {
        [$relation, $fields] = $this->resolveProfile($user);
        $attributes = Arr::only($data, $fields);
        if (
            $user->role === UserRole::Murid
            && blank($attributes['nis'] ?? null)
        ) {
            return;
        }

        $relation->create($attributes);
    }

    public function handle(User $user, array $data): void
    {
        [$relation, $fields] = $this->resolveProfile($user);
        $attributes = Arr::only($data, $fields);
        $profile = $relation->firstOrNew();

        if (
            $user->role === UserRole::Murid
            && ! $profile->exists
            && blank($attributes['nis'] ?? null)
        ) {
            return;
        }
        $profile->fill($attributes)->save();
    }

    private function resolveProfile(User $user): array
    {
        return $user->role === UserRole::Guru
            ? [
                $user->teacherProfile(),
                ['nip', 'phone', 'address'],
            ]
            : [
                $user->studentProfile(),
                ['nis', 'nisn', 'phone', 'major'],
            ];
    }
}
