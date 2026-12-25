<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class UserPolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_and_create_users(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $gate = Gate::forUser($admin);

        $this->assertTrue(
            $gate->allows('viewAny', User::class)
        );

        $this->assertTrue(
            $gate->allows('create', User::class)
        );
    }

    public function test_admin_can_manage_teacher_and_student_accounts(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        foreach ([UserRole::Guru, UserRole::Murid] as $role) {
            $target = User::factory()->create([
                'role' => $role,
            ]);

            $gate = Gate::forUser($admin);

            $this->assertTrue($gate->allows('view', $target));
            $this->assertTrue($gate->allows('update', $target));
            $this->assertTrue($gate->allows('updateStatus', $target));
            $this->assertTrue($gate->allows('delete', $target));
        }
    }

    public function test_admin_cannot_manage_another_admin_account(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $gate = Gate::forUser($admin);

        $this->assertFalse($gate->allows('view', $target));
        $this->assertFalse($gate->allows('update', $target));
        $this->assertFalse($gate->allows('updateStatus', $target));
        $this->assertFalse($gate->allows('delete', $target));
    }

    public function test_non_admin_cannot_manage_users(): void
    {
        foreach ([UserRole::Guru, UserRole::Murid] as $role) {
            $actor = User::factory()->create([
                'role' => $role,
            ]);

            $target = User::factory()->create([
                'role' => UserRole::Murid,
            ]);

            $gate = Gate::forUser($actor);

            $this->assertFalse(
                $gate->allows('viewAny', User::class)
            );

            $this->assertFalse(
                $gate->allows('create', User::class)
            );

            $this->assertFalse(
                $gate->allows('update', $target)
            );

            $this->assertFalse(
                $gate->allows('delete', $target)
            );
        }
    }
}
