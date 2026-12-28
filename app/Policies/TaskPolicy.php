<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TaskPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Guru;
    }

    public function view(User $user, Task $task): bool
    {
        return $user->role === UserRole::Guru
            && $task->assignment()->where('teacher_id', $user->id)->exists();
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Guru;
    }

    public function update(User $user, Task $task): bool
    {
        return $this->view($user, $task);
    }

    public function delete(User $user, Task $task): bool
    {
        return $this->view($user, $task);
    }

    public function submit(User $user, Task $task): bool
    {
        return $user->role === UserRole::Murid
            && $task->status === Task::STATUS_PUBLISHED
            && DB::table('class_members')
                ->where('student_id', $user->id)
                ->where('school_class_id', $task->assignment->school_class_id)
                ->where('academic_year_id', $task->assignment->schoolClass->academic_year_id)
                ->where('status', 'active')
                ->where('active_marker', true)
                ->exists();
    }
}
