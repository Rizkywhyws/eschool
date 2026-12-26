<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\SchoolClass;
use App\Models\User;

class SchoolClassPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, SchoolClass $class): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function delete(User $actor, SchoolClass $class): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function manageMembers(User $actor, SchoolClass $class): bool
    {
        return $actor->role === UserRole::Admin;
    }
}
