<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class UserPolicy
{
    public function viewAny(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function view(User $actor, User $target): Response
    {
        return $this->manageTarget($actor, $target);
    }

    public function create(User $actor): bool
    {
        return $actor->role === UserRole::Admin;
    }

    public function update(User $actor, User $target): Response
    {
        return $this->manageTarget($actor, $target);
    }

    public function updateStatus(User $actor, User $target): Response
    {
        return $this->manageTarget($actor, $target);
    }

    public function delete(User $actor, User $target): Response
    {
        return $this->manageTarget($actor, $target);
    }

    private function manageTarget(User $actor, User $target): Response
    {
        if ($actor->role !== UserRole::Admin) {
            return Response::deny();
        }

        if (! in_array($target->role, [
            UserRole::Guru,
            UserRole::Murid,
        ], true)) {
            return Response::denyAsNotFound();
        }

        return Response::allow();
    }
}
