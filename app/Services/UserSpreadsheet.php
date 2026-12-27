<?php

namespace App\Services;

use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;
use Throwable;
use ZipArchive;

class UserSpreadsheet
{
    public const MAX_ROWS = 100;

    private const MAX_ARCHIVE_ENTRIES = 256;

    private const MAX_UNCOMPRESSED_SIZE = 16 * 1024 * 1024;

    private const MAX_ENTRY_SIZE = 8 * 1024 * 1024;

    private const ZIP_READ_CHUNK_SIZE = 8192;

    private const COLUMNS = [
        'guru' => [
            'name' => 'Nama Lengkap',
            'email' => 'Email',
            'nip' => 'NIP',
            'phone' => 'Telepon',
            'address' => 'Alamat',
        ],
        'murid' => [
            'name' => 'Nama Lengkap',
            'email' => 'Email',
            'nis' => 'NIS',
            'nisn' => 'NISN',
            'phone' => 'Telepon',
            'major' => 'Jurusan',
        ],
    ];

    public function writeTemplate(string $role, string $path): void
    {
        $writer = new Writer;
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues(array_values(self::COLUMNS[$role])));
        $writer->close();
    }

    /**
     * @return array<int, array<string, ?string>> Kunci array = nomor baris Excel.
     */
    public function read(string $path, string $role): array
    {
        $this->validateArchive($path);

        try {
            $lines = $this->lines($path);
        } catch (Throwable) {
            $this->fail('File tidak bisa dibaca. Gunakan format .xlsx.');
        }

        $columns = self::COLUMNS[$role];
        $header = array_slice($lines[1] ?? [], 0, count($columns));

        if ($header !== array_values($columns)) {
            $this->fail('Kolom tidak sesuai template '.$role.'.');
        }

        unset($lines[1]);

        $rows = [];

        foreach ($lines as $number => $values) {
            $values = array_slice(
                array_pad($values, count($columns), ''),
                0,
                count($columns),
            );

            if (implode('', $values) === '') {
                continue;
            }

            $row = array_map(
                fn (string $value) => $value === '' ? null : $value,
                array_combine(array_keys($columns), $values),
            );

            $row['email'] = $row['email'] ? Str::lower($row['email']) : null;

            $rows[$number] = [...$row, 'role' => $role];
        }

        if ($rows === []) {
            $this->fail('File tidak berisi data.');
        }

        if (count($rows) > self::MAX_ROWS) {
            $this->fail('Maksimal '.self::MAX_ROWS.' baris per file.');
        }

        return $rows;
    }

    private function validateArchive(string $path): void
    {
        if (! class_exists(ZipArchive::class)) {
            $this->fail('Server tidak mendukung pembacaan arsip ZIP.');
        }

        $archive = new ZipArchive;
        $opened = false;

        try {
            $result = $archive->open(
                $path,
                ZipArchive::RDONLY | ZipArchive::CHECKCONS,
            );

            if ($result !== true) {
                $this->fail('File XLSX bukan arsip ZIP yang valid atau rusak.');
            }

            $opened = true;

            if (
                $archive->numFiles === 0
                || $archive->numFiles > self::MAX_ARCHIVE_ENTRIES
            ) {
                $this->fail('Jumlah komponen dalam file XLSX tidak valid.');
            }

            $declaredTotal = 0;
            $actualTotal = 0;
            $seenEntries = [];

            for ($index = 0; $index < $archive->numFiles; $index++) {
                $stat = $archive->statIndex(
                    $index,
                    ZipArchive::FL_UNCHANGED,
                );

                if ($stat === false) {
                    $this->fail('Struktur arsip XLSX tidak valid.');
                }

                // ZipArchive menjamin kedua field tersedia dengan tipe tersebut.
                $name = $stat['name'];
                $size = $stat['size'];

                if ($name === '' || $size < 0) {
                    $this->fail('Metadata arsip XLSX tidak valid.');
                }

                if (isset($seenEntries[$name])) {
                    $this->fail('Arsip XLSX memiliki komponen duplikat.');
                }

                $seenEntries[$name] = true;

                if ($size > self::MAX_ENTRY_SIZE) {
                    $this->fail(
                        'Ukuran hasil dekompresi salah satu komponen XLSX melebihi batas 8 MB.',
                    );
                }

                if ($size > self::MAX_UNCOMPRESSED_SIZE - $declaredTotal) {
                    $this->fail(
                        'Ukuran total hasil dekompresi XLSX melebihi batas 16 MB.',
                    );
                }

                $declaredTotal += $size;

                if (str_ends_with($name, '/')) {
                    if ($size !== 0) {
                        $this->fail('Struktur direktori dalam arsip XLSX tidak valid.');
                    }

                    continue;
                }

                $stream = $archive->getStreamIndex(
                    $index,
                    ZipArchive::FL_UNCHANGED,
                );

                if ($stream === false) {
                    $this->fail('Komponen dalam arsip XLSX tidak bisa dibaca.');
                }

                $entryBytes = 0;

                try {
                    while (! feof($stream)) {
                        $remainingEntry = self::MAX_ENTRY_SIZE - $entryBytes;
                        $remainingTotal = self::MAX_UNCOMPRESSED_SIZE - $actualTotal;

                        // Maksimal satu byte tambahan untuk mendeteksi pelanggaran batas.
                        $chunkSize = max(
                            1,
                            min(
                                self::ZIP_READ_CHUNK_SIZE,
                                $remainingEntry + 1,
                                $remainingTotal + 1,
                            ),
                        );

                        $chunk = fread($stream, $chunkSize);

                        if ($chunk === false) {
                            $this->fail('Terjadi kesalahan saat membaca isi arsip XLSX.');
                        }

                        if ($chunk === '') {
                            if (feof($stream)) {
                                break;
                            }

                            $this->fail('Arsip XLSX menghasilkan data yang tidak valid.');
                        }

                        $chunkBytes = strlen($chunk);

                        if (
                            $chunkBytes > $remainingEntry
                            || $chunkBytes > $remainingTotal
                        ) {
                            $this->fail(
                                'Ukuran hasil dekompresi XLSX melebihi batas yang diizinkan.',
                            );
                        }

                        $entryBytes += $chunkBytes;
                        $actualTotal += $chunkBytes;
                    }
                } finally {
                    fclose($stream);
                }

                if ($entryBytes !== $size) {
                    $this->fail('Ukuran komponen arsip XLSX tidak konsisten.');
                }
            }

            if ($actualTotal !== $declaredTotal) {
                $this->fail('Ukuran hasil dekompresi arsip XLSX tidak konsisten.');
            }
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable) {
            $this->fail('File tidak bisa dibaca. Gunakan format .xlsx.');
        } finally {
            if ($opened) {
                $archive->close();
            }
        }
    }

    /**
     * @return array<int, array<int, string>>
     */
    private function lines(string $path): array
    {
        $reader = new Reader;
        $reader->open($path);
        $lines = [];

        try {
            foreach ($reader->getSheetIterator() as $sheet) {
                foreach ($sheet->getRowIterator() as $number => $row) {
                    $lines[$number] = array_map(
                        fn ($cell) => $this->text($cell->getValue()),
                        $row->cells,
                    );

                    if (count($lines) > self::MAX_ROWS + 50) {
                        break;
                    }
                }

                break;
            }
        } finally {
            $reader->close();
        }

        return $lines;
    }

    private function text(mixed $value): string
    {
        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        return trim((string) $value);
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages([
            'file' => $message,
        ]);
    }
}
