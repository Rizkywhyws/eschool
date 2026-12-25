<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_status_of_manageable_user(): void
    {
        /** @var User $admin */
        $admin = User::factory()->createOne([
            'role' => UserRole::Admin,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Guru,
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.status', $target), [
                'is_active' => false,
            ]);

        $response->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'is_active' => false,
        ]);
    }

    public function test_admin_cannot_update_another_admin_status(): void
    {
        /** @var User $admin */
        $admin = User::factory()->createOne([
            'role' => UserRole::Admin,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Admin,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.users.status', $target), [
                'is_active' => false,
            ])
            ->assertNotFound();

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'is_active' => true,
        ]);
    }

    public function test_guru_cannot_update_user_status(): void
    {
        /** @var User $guru */
        $guru = User::factory()->create([
            'role' => UserRole::Guru,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Murid,
            'is_active' => true,
        ]);

        $this->actingAs($guru)
            ->patch(route('admin.users.status', $target), [
                'is_active' => false,
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'is_active' => true,
        ]);
    }

    public function test_admin_can_delete_manageable_user(): void
    {
        /** @var User $admin */
        $admin = User::factory()->createOne([
            'role' => UserRole::Admin,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Murid,
        ]);

        $response = $this->actingAs($admin)
            ->delete(route('admin.users.destroy', $target));

        $response->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseMissing('users', [
            'id' => $target->id,
        ]);
    }

    public function test_admin_can_create_teacher_account(): void
    {
        /** @var User $admin */
        $admin = User::factory()->createOne([
            'role' => UserRole::Admin,
        ]);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Budi Guru',
                'email' => 'budi.guru@example.com',
                'role' => 'guru',
                'nip' => '123456789012345678',
                'phone' => '08123456789',
                'address' => 'Jakarta',
            ]);

        $response->assertRedirect(route('admin.users.index'))
            ->assertSessionHas('activation_card');

        $this->assertDatabaseHas('users', [
            'email' => 'budi.guru@example.com',
            'role' => UserRole::Guru->value,
            'is_active' => true,
            'activated_at' => null,
        ]);

        $this->assertDatabaseHas('teacher_profiles', [
            'nip' => '123456789012345678',
        ]);
    }

    public function test_admin_can_create_student_account(): void
    {
        $admin = User::factory()->createOne([
            'role' => UserRole::Admin,
        ]);

        $response = $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Andi Murid',
                'email' => 'andi.murid@example.com',
                'role' => 'murid',
                'nis' => '20260001',
                'nisn' => '1234567890',
                'major' => 'IPA',
                'phone' => '08123456789',
            ]);

        $response->assertRedirect(route('admin.users.index'))
            ->assertSessionHas('activation_card');

        $this->assertDatabaseHas('users', [
            'email' => 'andi.murid@example.com',
            'role' => UserRole::Murid->value,
            'is_active' => true,
            'activated_at' => null,
        ]);

        $this->assertDatabaseHas('student_profiles', [
            'nis' => '20260001',
            'nisn' => '1234567890',
        ]);
    }

    public function test_admin_can_update_teacher_profile(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $teacher = User::factory()->create([
            'role' => UserRole::Guru,
        ]);

        $teacher->teacherProfile()->create([
            'nip' => '111111111111111111',
            'phone' => '08111111111',
            'address' => 'Alamat Lama',
        ]);

        $response = $this->actingAs($admin)
            ->patch(route('admin.users.update', $teacher), [
                'name' => 'Budi Updated',
                'email' => $teacher->email,
                'nip' => '222222222222222222',
                'phone' => '08222222222',
                'address' => 'Alamat Baru',
            ]);

        $response->assertRedirect(route('admin.users.index'));

        $this->assertDatabaseHas('users', [
            'id' => $teacher->id,
            'name' => 'Budi Updated',
        ]);

        $this->assertDatabaseHas('teacher_profiles', [
            'user_id' => $teacher->id,
            'nip' => '222222222222222222',
            'address' => 'Alamat Baru',
        ]);
    }

    public function test_admin_cannot_update_another_admin_account(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $target = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $originalName = $target->name;

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $target), [
                'name' => 'Nama yang Dimanipulasi',
                'email' => $target->email,
            ])
            ->assertNotFound();

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'name' => $originalName,
        ]);
    }
}
