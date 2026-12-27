<?php

namespace Tests\Feature\Admin;

use App\Services\UserSpreadsheet;
use Illuminate\Validation\ValidationException;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;
use Tests\TestCase;
use ZipArchive;

class UserImportArchiveSecurityTest extends TestCase
{
    private array $temporaryFiles = [];

    protected function tearDown(): void
    {
        foreach ($this->temporaryFiles as $path) {
            if (is_file($path)) {
                unlink($path);
            }
        }

        parent::tearDown();
    }

    public function test_rejects_archive_with_too_many_entries(): void
    {
        $entries = [];

        for ($i = 1; $i <= 257; $i++) {
            $entries["entry-{$i}.xml"] = '<root>test</root>';
        }

        $path = $this->createArchive($entries);

        $this->assertArchiveRejected(
            $path,
            'Jumlah komponen dalam file XLSX tidak valid.',
        );
    }

    public function test_rejects_archive_with_oversized_decompressed_entry(): void
    {
        $payload = str_repeat('A', 8 * 1024 * 1024 + 1);

        $path = $this->createArchive([
            'xl/sharedStrings.xml' => $payload,
        ]);

        // Arsip terkompresi tetap berada di bawah batas upload 2 MB.
        $this->assertLessThan(
            2 * 1024 * 1024,
            filesize($path),
        );

        $this->assertArchiveRejected(
            $path,
            'salah satu komponen XLSX melebihi batas 8 MB.',
        );
    }

    public function test_rejects_archive_exceeding_total_decompressed_size(): void
    {
        $payload = str_repeat('B', 6 * 1024 * 1024);

        $path = $this->createArchive([
            'part-1.xml' => $payload,
            'part-2.xml' => $payload,
            'part-3.xml' => $payload,
        ]);

        $this->assertArchiveRejected(
            $path,
            'total hasil dekompresi XLSX melebihi batas 16 MB.',
        );
    }

    public function test_accepts_valid_xlsx_archive_within_decompression_limits(): void
    {
        $path = $this->createValidWorkbook();

        $rows = app(UserSpreadsheet::class)->read($path, 'guru');

        $this->assertCount(1, $rows);

        $this->assertSame('Guru Pengujian', $rows[2]['name']);
        $this->assertSame('guru@example.test', $rows[2]['email']);
        $this->assertSame('guru', $rows[2]['role']);
    }

    /**
     * @param  array<string, string>  $entries
     */
    private function createArchive(array $entries): string
    {
        $path = $this->temporaryFile();

        $archive = new ZipArchive;

        $result = $archive->open(
            $path,
            ZipArchive::CREATE | ZipArchive::OVERWRITE,
        );

        if ($result !== true) {
            throw new \RuntimeException('Tidak bisa membuat arsip ZIP pengujian.');
        }

        try {
            foreach ($entries as $name => $contents) {
                if (! $archive->addFromString($name, $contents)) {
                    throw new \RuntimeException(
                        "Tidak bisa menambahkan komponen {$name}.",
                    );
                }

                if (! $archive->setCompressionName(
                    $name,
                    ZipArchive::CM_DEFLATE,
                    9,
                )) {
                    throw new \RuntimeException(
                        "Tidak bisa mengompresi komponen {$name}.",
                    );
                }
            }
        } finally {
            $archive->close();
        }

        return $path;
    }

    private function createValidWorkbook(): string
    {
        $path = $this->temporaryFile();

        $writer = new Writer;
        $writer->openToFile($path);

        $writer->addRow(Row::fromValues([
            'Nama Lengkap',
            'Email',
            'NIP',
            'Telepon',
            'Alamat',
        ]));

        $writer->addRow(Row::fromValues([
            'Guru Pengujian',
            'guru@example.test',
            '000000000000000001',
            '08123456789',
            'Alamat Pengujian',
        ]));

        $writer->close();

        return $path;
    }

    private function temporaryFile(): string
    {
        $path = tempnam(sys_get_temp_dir(), 'sisekolah-');

        if ($path === false) {
            throw new \RuntimeException('Tidak bisa membuat file sementara.');
        }

        $this->temporaryFiles[] = $path;

        return $path;
    }

    private function assertArchiveRejected(
        string $path,
        string $expectedMessage,
    ): void {
        try {
            app(UserSpreadsheet::class)->read($path, 'guru');

            $this->fail('Arsip seharusnya ditolak oleh validasi keamanan.');
        } catch (ValidationException $exception) {
            $errors = $exception->errors();

            $this->assertArrayHasKey('file', $errors);

            $this->assertStringContainsString(
                $expectedMessage,
                $errors['file'][0],
            );
        }
    }
}
