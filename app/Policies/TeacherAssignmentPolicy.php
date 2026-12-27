<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\TeacherAssignment;
use App\Models\User;

class TeacherAssignmentPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, TeacherAssignment $assignment): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function delete(User $actor, TeacherAssignment $assignment): bool
    {
        return $actor->role === UserRole::Admin;
    }
}
