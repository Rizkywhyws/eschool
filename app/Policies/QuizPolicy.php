<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Quiz;
use App\Models\User;

class QuizPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Guru;
    }

    public function view(User $user, Quiz $quiz): bool
    {
        return $user->role === UserRole::Guru && $quiz->isOwnedBy($user);
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Guru;
    }

    public function update(User $user, Quiz $quiz): bool
    {
        return $this->view($user, $quiz);
    }

    public function delete(User $user, Quiz $quiz): bool
    {
        return $this->view($user, $quiz);
    }

    public function publishResults(User $user, Quiz $quiz): bool
    {
        return $this->view($user, $quiz);
    }

    public function attempt(User $user, Quiz $quiz): bool
    {
        return $user->role === UserRole::Murid && $quiz->isAvailableTo($user);
    }
}
