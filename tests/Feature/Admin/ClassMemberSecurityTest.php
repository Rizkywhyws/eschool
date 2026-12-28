<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Tests\TestCase;

class ClassMemberSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function user(UserRole $role, bool $isActive = true): User
    {
        return User::factory()->create([
            'role' => $role,
            'is_active' => $isActive,
        ]);
    }

    private function schoolClass(string $name): SchoolClass
    {
        $year = AcademicYear::firstOrCreate([
            'name' => '2026/2027',
        ]);

        return SchoolClass::create([
            'academic_year_id' => $year->id,
            'name' => $name,
            'level' => 'X',
        ]);
    }

    public function test_admin_cannot_remove_student_from_another_class_by_manipulating_class_id(): void
    {
        $admin = $this->user(UserRole::Admin);
        $student = $this->user(UserRole::Murid);

        $originalClass = $this->schoolClass('X RPL 1');
        $otherClass = $this->schoolClass('X RPL 2');

        $this->actingAs($admin);

        // Daftarkan murid ke kelas pertama.
        $this->post("/admin/classes/{$originalClass->id}/members", [
            'student_ids' => [$student->id],
        ])->assertSessionHasNoErrors();

        // Coba menghapus murid melalui ID kelas yang berbeda.
        $this->delete("/admin/classes/{$otherClass->id}/members/{$student->id}")
            ->assertNotFound();

        // Keanggotaan pada kelas asli harus tetap ada.
        $this->assertDatabaseCount('class_members', 1);

        $this->assertDatabaseHas('class_members', [
            'school_class_id' => $originalClass->id,
            'student_id' => $student->id,
        ]);

        $this->assertDatabaseMissing('class_members', [
            'school_class_id' => $otherClass->id,
            'student_id' => $student->id,
        ]);
    }

    public function test_admin_cannot_remove_student_who_is_not_a_member_of_the_class(): void
    {
        $admin = $this->user(UserRole::Admin);
        $student = $this->user(UserRole::Murid);
        $class = $this->schoolClass('X RPL 1');

        $this->actingAs($admin)
            ->delete("/admin/classes/{$class->id}/members/{$student->id}")
            ->assertNotFound();

        $this->assertDatabaseCount('class_members', 0);
    }

    public function test_teacher_cannot_be_enrolled_as_a_class_member(): void
    {
        $admin = $this->user(UserRole::Admin);
        $teacher = $this->user(UserRole::Guru);
        $class = $this->schoolClass('X RPL 1');

        $this->actingAs($admin)
            ->post("/admin/classes/{$class->id}/members", [
                'student_ids' => [$teacher->id],
            ])
            ->assertSessionHasErrors('student_ids.0');

        $this->assertDatabaseCount('class_members', 0);
    }

    public function test_admin_cannot_be_enrolled_as_a_class_member(): void
    {
        $admin = $this->user(UserRole::Admin);
        $anotherAdmin = $this->user(UserRole::Admin);
        $class = $this->schoolClass('X RPL 1');

        $this->actingAs($admin)
            ->post("/admin/classes/{$class->id}/members", [
                'student_ids' => [$anotherAdmin->id],
            ])
            ->assertSessionHasErrors('student_ids.0');

        $this->assertDatabaseCount('class_members', 0);
    }

    public function test_inactive_student_cannot_be_enrolled(): void
    {
        $admin = $this->user(UserRole::Admin);
        $student = $this->user(UserRole::Murid, false);
        $class = $this->schoolClass('X RPL 1');

        $this->actingAs($admin)
            ->post("/admin/classes/{$class->id}/members", [
                'student_ids' => [$student->id],
            ])
            ->assertSessionHasErrors('student_ids.0');

        $this->assertDatabaseCount('class_members', 0);
    }

    public function test_nonexistent_class_cannot_be_used_to_remove_members(): void
    {
        $admin = $this->user(UserRole::Admin);
        $student = $this->user(UserRole::Murid);

        $this->actingAs($admin)
            ->delete("/admin/classes/999999/members/{$student->id}")
            ->assertNotFound();

        $this->assertDatabaseCount('class_members', 0);
    }

    public function test_class_member_import_rejects_entire_batch_when_one_row_is_invalid(): void
    {
        $admin = $this->user(UserRole::Admin);
        $student = $this->user(UserRole::Murid);
        StudentProfile::query()->forceCreate([
            'user_id' => $student->id,
            'nis' => '1234567890',
            'nisn' => '1234567890',
        ]);
        $class = $this->schoolClass('X RPL 1');

        $this->actingAs($admin)
            ->from('/admin/classes')
            ->post("/admin/classes/{$class->id}/members/import", [
                'file' => $this->makeMemberWorkbook(['1234567890', '0000000000']),
            ])
            ->assertRedirect('/admin/classes')
            ->assertSessionHasErrors('file');

        $this->assertDatabaseCount('class_members', 0);
    }

    /** @param list<string> $nisns */
    private function makeMemberWorkbook(array $nisns): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'class-members-');
        if ($path === false) {
            throw new \RuntimeException('Tidak bisa membuat file sementara.');
        }

        try {
            $writer = new Writer;
            $writer->openToFile($path);
            $writer->addRow(Row::fromValues(['NISN']));
            foreach ($nisns as $nisn) {
                $writer->addRow(Row::fromValues([$nisn]));
            }
            $writer->close();
            $contents = file_get_contents($path);
            if ($contents === false) {
                throw new \RuntimeException('Tidak bisa membaca file sementara.');
            }

            return UploadedFile::fake()->createWithContent('members.xlsx', $contents);
        } finally {
            if (is_file($path)) {
                unlink($path);
            }
        }
    }
}
