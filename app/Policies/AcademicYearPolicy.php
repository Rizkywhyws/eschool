<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\User;

class AcademicYearPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, AcademicYear $academicYear): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function delete(User $actor, AcademicYear $academicYear): bool
    {
        return $actor->role === UserRole::Admin;
    }
}
