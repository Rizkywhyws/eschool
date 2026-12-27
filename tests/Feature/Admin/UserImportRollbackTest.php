<?php

namespace Tests\Feature\Admin;

use App\Actions\Users\SaveUserProfile;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Mockery;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Tests\TestCase;

class UserImportRollbackTest extends TestCase
{
    use RefreshDatabase;

    public function test_import_rolls_back_all_created_records_when_processing_fails_midway(): void
    {
        $this->actingAsAdmin();

        $realSaveProfile = new SaveUserProfile;
        $profileCalls = 0;

        $saveProfile = Mockery::mock(SaveUserProfile::class);

        $saveProfile->shouldReceive('createForNewUser')
            ->twice()
            ->andReturnUsing(
                function (User $user, array $data) use (
                    $realSaveProfile,
                    &$profileCalls,
                ): void {
                    $realSaveProfile->createForNewUser($user, $data);

                    $profileCalls++;

                    if ($profileCalls === 2) {
                        throw ValidationException::withMessages([
                            'file' => 'Simulated failure during user import.',
                        ]);
                    }
                }
            );

        $this->app->instance(SaveUserProfile::class, $saveProfile);

        $this->from('/admin/users')
            ->post('/admin/users/import', [
                'role' => 'guru',
                'file' => $this->makeWorkbook($this->teacherRows(2)),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');

        $this->assertSame(2, $profileCalls);

        $this->assertDatabaseCount('users', 1);

        $this->assertDatabaseCount('teacher_profiles', 0);

        $this->assertDatabaseCount('user_activation_codes', 0);

        $this->assertDatabaseMissing('users', [
            'email' => 'guru1@example.test',
        ]);

        $this->assertDatabaseMissing('users', [
            'email' => 'guru2@example.test',
        ]);
    }

    private function actingAsAdmin(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $this->actingAs($admin);
    }

    /**
     * @param  array<int, array<int, string>>  $rows
     */
    private function makeWorkbook(array $rows): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'sisekolah-');

        if ($path === false) {
            throw new \RuntimeException('Tidak bisa membuat file sementara.');
        }

        try {
            $writer = new Writer;
            $writer->openToFile($path);

            foreach ($rows as $values) {
                $writer->addRow(Row::fromValues($values));
            }

            $writer->close();

            $contents = file_get_contents($path);

            if ($contents === false) {
                throw new \RuntimeException('Tidak bisa membaca file spreadsheet.');
            }

            return UploadedFile::fake()->createWithContent(
                'users.xlsx',
                $contents,
            );
        } finally {
            if (is_file($path)) {
                unlink($path);
            }
        }
    }

    /**
     * @return list<list<string>>
     */
    private function teacherRows(int $count): array
    {
        $rows = [
            ['Nama Lengkap', 'Email', 'NIP', 'Telepon', 'Alamat'],
        ];

        for ($i = 1; $i <= $count; $i++) {
            $rows[] = [
                "Guru {$i}",
                "guru{$i}@example.test",
                str_pad((string) $i, 18, '0', STR_PAD_LEFT),
                '08123456789',
                'Alamat Pengujian',
            ];
        }

        return $rows;
    }
}
