<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\QuizAttempt;
use App\Models\User;

class QuizAttemptPolicy
{
    public function view(User $user, QuizAttempt $attempt): bool
    {
        return $this->work($user, $attempt) || $this->grade($user, $attempt);
    }

    public function work(User $user, QuizAttempt $attempt): bool
    {
        return $user->role === UserRole::Murid && $attempt->student_id === $user->id;
    }

    public function grade(User $user, QuizAttempt $attempt): bool
    {
        return $user->role === UserRole::Guru && $attempt->quiz->isOwnedBy($user);
    }
}
