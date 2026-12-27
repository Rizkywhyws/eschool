<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Tests\TestCase;

class UserImportSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_upload_spreadsheet(): void
    {
        $this->post('/admin/users/import/preview', [
            'role' => 'guru',
        ])->assertRedirect('/login');
    }

    public function test_rejects_unsupported_file_extension(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import/preview', [
                'role' => 'guru',
                'file' => UploadedFile::fake()->createWithContent(
                    'malicious.php',
                    '<?php echo "payload";',
                ),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');
    }

    public function test_rejects_plain_text_disguised_as_xlsx(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import', [
                'role' => 'guru',
                'file' => UploadedFile::fake()->createWithContent(
                    'fake.xlsx',
                    '<?php echo "not an Excel file";',
                ),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');

        // Tidak boleh ada akun tambahan yang dibuat.
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('user_activation_codes', 0);
    }

    public function test_rejects_corrupted_xlsx_archive(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import/preview', [
                'role' => 'guru',
                'file' => UploadedFile::fake()->createWithContent(
                    'corrupted.xlsx',
                    "PK\x03\x04broken-archive",
                ),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');
    }

    public function test_rejects_file_exceeding_maximum_upload_size(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import/preview', [
                'role' => 'guru',
                'file' => UploadedFile::fake()->create(
                    'oversized.xlsx',
                    2049,
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                ),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');
    }

    public function test_rejects_invalid_spreadsheet_headers(): void
    {
        $this->actingAsAdmin();

        $rows = [
            ['Invalid Header', 'Email', 'NIP', 'Telepon', 'Alamat'],
            ['Guru Pengujian', 'guru@example.test', '000000000000000001', '08123456789', 'Alamat'],
        ];

        $this->from('/admin/users')
            ->post('/admin/users/import/preview', [
                'role' => 'guru',
                'file' => $this->makeWorkbook($rows),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');
    }

    public function test_rejects_spreadsheet_exceeding_maximum_rows(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import/preview', [
                'role' => 'guru',
                'file' => $this->makeWorkbook($this->teacherRows(101)),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('file');
    }

    public function test_accepts_valid_xlsx_and_creates_teacher_account(): void
    {
        $this->actingAsAdmin();

        $this->from('/admin/users')
            ->post('/admin/users/import', [
                'role' => 'guru',
                'file' => $this->makeWorkbook($this->teacherRows(1)),
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHas('success')
            ->assertSessionHas('activation_cards');

        $this->assertDatabaseHas('users', [
            'email' => 'guru1@example.test',
            'role' => UserRole::Guru->value,
        ]);

        $this->assertDatabaseHas('teacher_profiles', [
            'nip' => '000000000000000001',
        ]);

        $this->assertDatabaseCount('user_activation_codes', 1);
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
