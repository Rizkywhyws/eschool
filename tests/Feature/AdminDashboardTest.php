<?php

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\SchoolClass;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admin dashboard reports database statistics for the active academic year', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $students = User::factory()->count(2)->create(['role' => UserRole::Murid]);
    User::factory()->create(['role' => UserRole::Murid, 'is_active' => false]);
    Course::create(['code' => 'MAT-01', 'name' => 'Matematika']);

    $activeYear = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'status' => AcademicYear::STATUS_ACTIVE,
    ]);
    $class = SchoolClass::create([
        'academic_year_id' => $activeYear->id,
        'name' => 'X RPL 1',
        'level' => 'X',
        'homeroom_teacher_id' => $teacher->id,
    ]);
    $class->enrollStudents($students->pluck('id')->all());

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('stats.0.value', 5)
            ->where('stats.1.value', 1)
            ->where('stats.2.value', 3)
            ->where('stats.3.value', 1)
            ->where('stats.4.value', 1)
            ->where('academicYear', '2026/2027')
            ->where('grades.0.groups', 1)
            ->where('grades.0.students', 2)
            ->where('grades.1.groups', 0)
            ->where('averageStudentsPerClass', 2)
            ->where('inactiveCount', 1)
            ->has('activities', 4),
        );
});

test('non-admin users cannot access the admin dashboard', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);

    $this->actingAs($teacher)
        ->get(route('admin.dashboard'))
        ->assertForbidden();
});
