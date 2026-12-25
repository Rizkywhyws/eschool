<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserImportAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guru_cannot_access_user_import_endpoints(): void
    {
        $guru = User::factory()->create([
            'role' => UserRole::Guru,
        ]);

        $this->actingAs($guru);

        $this->get('/admin/users/import/template/guru')
            ->assertForbidden();

        $this->post('/admin/users/import/preview')
            ->assertForbidden();

        $this->post('/admin/users/import')
            ->assertForbidden();
    }

    public function test_student_cannot_access_user_import_endpoints(): void
    {
        $murid = User::factory()->create([
            'role' => UserRole::Murid,
        ]);

        $this->actingAs($murid);

        $this->get('/admin/users/import/template/murid')
            ->assertForbidden();

        $this->post('/admin/users/import/preview')
            ->assertForbidden();

        $this->post('/admin/users/import')
            ->assertForbidden();
    }
}
