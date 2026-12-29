<?php

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Support\Facades\DB;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('inactive users cannot view or update their profile', function () {
    $user = User::factory()->create(['is_active' => false]);

    $this->actingAs($user)
        ->get(route('profile.edit'))
        ->assertRedirect(route('login'));

    $this->assertGuest();

    $this->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ])
        ->assertRedirect(route('login'));

    expect($user->fresh()->name)->not->toBe('Updated Name');
    expect($user->fresh()->email)->not->toBe('updated@example.com');
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->email_verified_at)->toBeNull();
});

test('email is stored in lowercase so the user can still log in', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'Test@Example.com',
        ])
        ->assertSessionHasNoErrors();

    expect($user->refresh()->email)->toBe('test@example.com');

    $this->post(route('logout'));

    $this->post(route('login.store'), [
        'email' => 'Test@Example.com',
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});

test('email must be unique regardless of case', function () {
    User::factory()->create(['email' => 'taken@example.com']);

    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'Taken@Example.com',
        ]);

    $response
        ->assertSessionHasErrors('email')
        ->assertRedirect(route('profile.edit'));
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $this
        ->from(route('profile.edit'))
        ->actingAs($user)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));

    $response = $this->delete(route('profile.destroy'), [
        'password' => 'password',
    ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('student with class history cannot delete their account and keeps the history', function () {
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $academicYear = AcademicYear::create(['name' => '2026/2027']);
    $schoolClass = SchoolClass::create([
        'academic_year_id' => $academicYear->id,
        'name' => 'X RPL 1',
        'level' => 'X',
    ]);
    DB::table('class_members')->insert([
        'school_class_id' => $schoolClass->id,
        'academic_year_id' => $academicYear->id,
        'student_id' => $student->id,
        'status' => 'active',
        'active_marker' => true,
        'started_at' => now()->toDateString(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $this->from(route('profile.edit'))
        ->actingAs($student)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));

    $this->delete(route('profile.destroy'), [
        'password' => 'password',
    ])
        ->assertSessionHasErrors('account')
        ->assertRedirect(route('profile.edit'));

    $this->assertAuthenticatedAs($student);
    expect($student->fresh())->not->toBeNull();
    $this->assertDatabaseHas('class_members', [
        'school_class_id' => $schoolClass->id,
        'student_id' => $student->id,
    ]);
});

test('teacher with class history cannot delete their account and keeps the class relationship', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $academicYear = AcademicYear::create(['name' => '2026/2027']);
    $schoolClass = SchoolClass::create([
        'academic_year_id' => $academicYear->id,
        'name' => 'X RPL 1',
        'level' => 'X',
        'homeroom_teacher_id' => $teacher->id,
    ]);

    $this->from(route('profile.edit'))
        ->actingAs($teacher)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));

    $this->delete(route('profile.destroy'), [
        'password' => 'password',
    ])
        ->assertSessionHasErrors('account')
        ->assertRedirect(route('profile.edit'));

    $this->assertAuthenticatedAs($teacher);
    expect($teacher->fresh())->not->toBeNull();
    $this->assertDatabaseHas('school_classes', [
        'id' => $schoolClass->id,
        'homeroom_teacher_id' => $teacher->id,
    ]);
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));

    $response = $this->delete(route('profile.destroy'), [
        'password' => 'wrong-password',
    ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    expect($user->fresh())->not->toBeNull();
});
