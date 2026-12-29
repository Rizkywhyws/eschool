<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_role_is_redirected_to_its_dashboard_after_login()
    {
        foreach (UserRole::cases() as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])
                ->assertRedirect(route($role->dashboardRoute()));

            $this->post(route('logout'));
        }
    }

    public function test_users_can_only_access_their_own_area()
    {
        foreach (UserRole::cases() as $role) {
            $user = User::factory()->createOne(['role' => $role]);

            foreach (UserRole::cases() as $area) {
                $this->actingAs($user)
                    ->get(route($area->dashboardRoute()))
                    ->assertStatus($role === $area ? 200 : 403);
            }
        }
    }

    public function test_guests_are_redirected_to_login()
    {
        foreach (UserRole::cases() as $role) {
            $this->get(route($role->dashboardRoute()))->assertRedirect(route('login'));
        }
    }

    public function test_teacher_pages_are_only_available_to_teachers(): void
    {
        $teacherRoutes = [
            'teacher.dashboard',
            'teacher.classes',
            'teacher.calendar',
            'teacher.materials.index',
            'teacher.assignments',
            'teacher.quizzes',
            'teacher.attendance',
            'teacher.analytics',
        ];

        foreach ($teacherRoutes as $route) {
            $this->actingAs(User::factory()->create(['role' => UserRole::Guru]))
                ->get(route($route))
                ->assertOk();

            foreach ([UserRole::Admin, UserRole::Murid] as $role) {
                $this->actingAs(User::factory()->create(['role' => $role]))
                    ->get(route($route))
                    ->assertForbidden();
            }
        }
    }
}
