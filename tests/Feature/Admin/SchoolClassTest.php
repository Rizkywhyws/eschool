<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolClassTest extends TestCase
{
    use RefreshDatabase;

    private function user(UserRole $role): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true]);
    }

    private function schoolClass(string $name = 'X RPL 1'): SchoolClass
    {
        $year = AcademicYear::firstOrCreate(['name' => '2026/2027']);

        return SchoolClass::create(['academic_year_id' => $year->id, 'name' => $name, 'level' => 'X']);
    }

    private function payload(array $override = []): array
    {
        $year = AcademicYear::firstOrCreate(['name' => '2026/2027']);

        return ['name' => 'X RPL 1', 'level' => 'X', 'academic_year_id' => $year->id, ...$override];
    }

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/admin/classes')->assertRedirect('/login');
    }

    public function test_teacher_and_student_cannot_manage_classes(): void
    {
        $class = $this->schoolClass();

        foreach ([UserRole::Guru, UserRole::Murid] as $role) {
            $this->actingAs($this->user($role));

            $this->get('/admin/classes')->assertForbidden();
            $this->post('/admin/classes', $this->payload(['name' => 'X RPL 9']))->assertForbidden();
            $this->delete("/admin/classes/{$class->id}")->assertForbidden();
            $this->post("/admin/classes/{$class->id}/members", ['student_ids' => [1]])->assertForbidden();
        }

        $this->assertDatabaseCount('school_classes', 1);
    }

    public function test_admin_can_create_a_class(): void
    {
        $this->actingAs($this->user(UserRole::Admin))
            ->post('/admin/classes', $this->payload())
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('school_classes', ['name' => 'X RPL 1']);
    }

    public function test_class_name_and_homeroom_teacher_are_unique_per_year(): void
    {
        $teacher = $this->user(UserRole::Guru);
        $this->actingAs($this->user(UserRole::Admin));
        $this->post('/admin/classes', $this->payload(['homeroom_teacher_id' => $teacher->id]));

        $this->post('/admin/classes', $this->payload(['homeroom_teacher_id' => $teacher->id]))
            ->assertSessionHasErrors(['name', 'homeroom_teacher_id']);

        $this->assertDatabaseCount('school_classes', 1);
    }

    public function test_student_has_one_active_class_and_history_is_kept(): void
    {
        $student = $this->user(UserRole::Murid);
        $first = $this->schoolClass();
        $second = $this->schoolClass('X RPL 2');
        $this->actingAs($this->user(UserRole::Admin));
        $data = ['student_ids' => [$student->id]];

        $this->post("/admin/classes/{$first->id}/members", $data)->assertSessionHasNoErrors();
        $this->post("/admin/classes/{$second->id}/members", $data)->assertSessionHasErrors('student_ids');

        $this->delete("/admin/classes/{$first->id}/members/{$student->id}");
        $this->post("/admin/classes/{$second->id}/members", $data)->assertSessionHasNoErrors();

        $this->assertDatabaseCount('class_members', 2);
        $this->assertDatabaseHas('class_members', ['school_class_id' => $first->id, 'status' => 'removed']);
    }

    public function test_class_and_student_with_history_cannot_be_deleted(): void
    {
        $student = $this->user(UserRole::Murid);
        $class = $this->schoolClass();
        $this->actingAs($this->user(UserRole::Admin));
        $this->post("/admin/classes/{$class->id}/members", ['student_ids' => [$student->id]]);

        $this->delete("/admin/classes/{$class->id}")->assertSessionHasErrors('class');
        $this->delete("/admin/users/{$student->id}")->assertSessionHasErrors('user');

        $this->assertModelExists($class);
        $this->assertModelExists($student);
    }
}
