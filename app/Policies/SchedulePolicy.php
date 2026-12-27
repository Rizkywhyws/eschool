<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Schedule;
use App\Models\User;

class SchedulePolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, Schedule $schedule): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function delete(User $actor, Schedule $schedule): bool
    {
        return $actor->role === UserRole::Admin;
    }
}
