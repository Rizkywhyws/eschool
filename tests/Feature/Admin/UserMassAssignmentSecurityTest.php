<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserMassAssignmentSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create([
            'role' => UserRole::Admin,
        ]);
    }

    private function teacher(): User
    {
        $teacher = User::factory()->create([
            'role' => UserRole::Guru,
            'is_active' => true,
            'activated_at' => now()->subDays(3),
            'email_verified_at' => now()->subDays(2),
        ]);

        $teacher->teacherProfile()->create([
            'nip' => '111111111111111111',
            'phone' => '08123456789',
            'address' => 'Alamat Lama',
        ]);

        return $teacher;
    }

    public function test_admin_cannot_escalate_user_role_through_update_endpoint(): void
    {
        $admin = $this->admin();
        $teacher = $this->teacher();

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $teacher), [
                'name' => 'Guru Updated',
                'email' => $teacher->email,
                'role' => 'admin',
            ])
            ->assertRedirect(route('admin.users.index'))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', [
            'id' => $teacher->id,
            'name' => 'Guru Updated',
            'role' => UserRole::Guru->value,
        ]);
    }

    public function test_admin_cannot_modify_protected_account_attributes_through_update_endpoint(): void
    {
        $admin = $this->admin();
        $teacher = $this->teacher();

        $originalPassword = $teacher->getRawOriginal('password');
        $originalUserCode = $teacher->getRawOriginal('user_code');
        $originalActivatedAt = $teacher->getRawOriginal('activated_at');
        $originalEmailVerifiedAt = $teacher->getRawOriginal('email_verified_at');

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $teacher), [
                'name' => 'Guru Updated',
                'email' => $teacher->email,
                'nip' => '111111111111111111',

                // Percobaan manipulasi atribut sensitif.
                'role' => 'admin',
                'is_active' => false,
                'activated_at' => now()->addYears(10)->toDateTimeString(),
                'email_verified_at' => null,
                'password' => 'AttackerPassword123!',
                'user_code' => 'ADM9999999',
            ])
            ->assertRedirect(route('admin.users.index'))
            ->assertSessionHasNoErrors();

        $updated = $teacher->fresh();

        $this->assertSame(UserRole::Guru, $updated->role);
        $this->assertTrue($updated->is_active);

        $this->assertSame(
            $originalPassword,
            $updated->getRawOriginal('password'),
        );

        $this->assertSame(
            $originalUserCode,
            $updated->getRawOriginal('user_code'),
        );

        $this->assertSame(
            $originalActivatedAt,
            $updated->getRawOriginal('activated_at'),
        );

        $this->assertSame(
            $originalEmailVerifiedAt,
            $updated->getRawOriginal('email_verified_at'),
        );
    }

    public function test_admin_status_endpoint_only_changes_is_active(): void
    {
        $admin = $this->admin();
        $teacher = $this->teacher();

        $originalPassword = $teacher->getRawOriginal('password');
        $originalUserCode = $teacher->getRawOriginal('user_code');
        $originalActivatedAt = $teacher->getRawOriginal('activated_at');
        $originalEmailVerifiedAt = $teacher->getRawOriginal('email_verified_at');

        $this->actingAs($admin)
            ->patch(route('admin.users.status', $teacher), [
                'is_active' => false,

                // Atribut lain tidak boleh ikut berubah.
                'role' => 'admin',
                'activated_at' => now()->addYears(10)->toDateTimeString(),
                'email_verified_at' => null,
                'password' => 'AttackerPassword123!',
                'user_code' => 'ADM9999999',
            ])
            ->assertRedirect(route('admin.users.index'))
            ->assertSessionHasNoErrors();

        $updated = $teacher->fresh();

        $this->assertFalse($updated->is_active);
        $this->assertSame(UserRole::Guru, $updated->role);

        $this->assertSame(
            $originalPassword,
            $updated->getRawOriginal('password'),
        );

        $this->assertSame(
            $originalUserCode,
            $updated->getRawOriginal('user_code'),
        );

        $this->assertSame(
            $originalActivatedAt,
            $updated->getRawOriginal('activated_at'),
        );

        $this->assertSame(
            $originalEmailVerifiedAt,
            $updated->getRawOriginal('email_verified_at'),
        );
    }

    public function test_user_creation_rejects_admin_role_injected_through_request(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'Injected Admin',
                'email' => 'injected.admin@example.test',
                'role' => 'admin',
                'nip' => '222222222222222222',

                // Percobaan mengatur atribut internal.
                'is_active' => true,
                'activated_at' => now()->toDateTimeString(),
                'email_verified_at' => now()->toDateTimeString(),
                'user_code' => 'ADM9999999',
            ])
            ->assertSessionHasErrors('role');

        $this->assertDatabaseMissing('users', [
            'email' => 'injected.admin@example.test',
        ]);

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('user_activation_codes', 0);
    }
}
