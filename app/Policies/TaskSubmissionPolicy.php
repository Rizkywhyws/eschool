<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\TaskSubmission;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TaskSubmissionPolicy
{
    public function view(User $user, TaskSubmission $submission): bool
    {
        return $user->role === UserRole::Guru
            && $submission->task
                ->assignment()
                ->where('teacher_id', $user->id)
                ->exists();
    }

    public function grade(User $user, TaskSubmission $submission): bool
    {
        return $this->view($user, $submission);
    }

    public function replace(User $user, TaskSubmission $submission): bool
    {
        return $user->role === UserRole::Murid
            && $submission->student_id === $user->id
            && $submission->task->status === 'published'
            && now()->lessThanOrEqualTo($submission->task->due_at)
            && DB::table('class_members')
                ->where('student_id', $user->id)
                ->where('school_class_id', $submission->task->assignment->school_class_id)
                ->where('academic_year_id', $submission->task->assignment->schoolClass->academic_year_id)
                ->where('status', 'active')
                ->where('active_marker', true)
                ->exists();
    }
}
