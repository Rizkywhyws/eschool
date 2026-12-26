<?php

namespace App\Actions\Users;

use App\Enums\UserRole;
use App\Models\StudentProfile;
use App\Models\TeacherProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Arr;

class SaveUserProfile
{
    /**
     * @param  array<string, mixed>  $data
     */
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

    /**
     * @param  array<string, mixed>  $data
     */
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

    /**
     * @return array{
     *     HasOne<TeacherProfile, User>|HasOne<StudentProfile, User>,
     *     list<string>
     * }
     */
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
