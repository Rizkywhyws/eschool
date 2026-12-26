<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, Course $course): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function delete(User $actor, Course $course): bool
    {
        return $actor->role === UserRole::Admin;
    }
}
