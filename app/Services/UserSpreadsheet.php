<?php

namespace App\Services;

use DateTimeInterface;
use Illuminate\Validation\ValidationException;
use OpenSpout\Common\Entity\Cell\NumericCell;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;
use Throwable;
use ZipArchive;

class UserSpreadsheet
{
    public const MAX_ROWS = 100;

    private const MAX_PHYSICAL_ROWS = 10000;

    private const MAX_ARCHIVE_ENTRIES = 256;

    private const MAX_UNCOMPRESSED_SIZE = 16 * 1024 * 1024;

    private const MAX_ENTRY_SIZE = 8 * 1024 * 1024;

    private const ZIP_READ_CHUNK_SIZE = 8192;

    private const TEXT_FIELDS = ['nip', 'nis', 'nisn', 'phone'];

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

    private const CLASS_MEMBER_COLUMNS = [
        'nisn' => 'NISN',
    ];

    public function writeTemplate(string $role, string $path): void
    {
        $columns = self::COLUMNS[$role] ?? null;
        if ($columns === null) {
            $this->fail('Jenis template tidak valid.');
        }
        $this->writeTemplateFile($path, $columns, self::TEXT_FIELDS);
    }

    public function writeClassMemberTemplate(string $path): void
    {
        $this->writeTemplateFile(
            $path,
            self::CLASS_MEMBER_COLUMNS,
            ['nisn'],
        );
    }

    /**
     * @return array<int, array{nisn: ?string}>
     */
    public function readClassMembers(string $path): array
    {
        $this->validateArchive($path);
        try {
            $lines = $this->lines($path, [0 => 'NISN']);
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable) {
            $this->fail('File tidak bisa dibaca. Gunakan format .xlsx.');
        }
        $this->validateHeader($lines, self::CLASS_MEMBER_COLUMNS);
        unset($lines[1]);
        $rows = [];
        foreach ($lines as $number => $values) {
            $this->validateExtraColumns($values, count(self::CLASS_MEMBER_COLUMNS), $number);
            $values = array_slice(
                array_pad($values, count(self::CLASS_MEMBER_COLUMNS), ''),
                0,
                count(self::CLASS_MEMBER_COLUMNS),
            );
            if (implode('', $values) === '') {
                continue;
            }
            $rows[$number] = [
                'nisn' => $values[0] === '' ? null : $values[0],
            ];
        }
        if ($rows === []) {
            $this->fail('File tidak berisi data.');
        }

        return $rows;
    }

    /**
     * @return array<int, array<string, ?string>>
     */
    public function read(string $path, string $role): array
    {
        $columns = self::COLUMNS[$role] ?? null;
        if ($columns === null) {
            $this->fail('Jenis import tidak valid.');
        }
        $this->validateArchive($path);
        $textColumns = [];
        foreach (array_keys($columns) as $index => $field) {
            if (in_array($field, self::TEXT_FIELDS, true)) {
                $textColumns[$index] = strtoupper($field);
            }
        }
        try {
            $lines = $this->lines($path, $textColumns);
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (Throwable) {
            $this->fail('File tidak bisa dibaca. Gunakan format .xlsx.');
        }
        $this->validateHeader($lines, $columns);
        unset($lines[1]);
        $rows = [];
        foreach ($lines as $number => $values) {
            $this->validateExtraColumns($values, count($columns), $number);
            $values = array_slice(
                array_pad($values, count($columns), ''),
                0,
                count($columns),
            );
            if (implode('', $values) === '') {
                continue;
            }
            $row = array_map(
                static fn (string $value) => $value === '' ? null : $value,
                array_combine(array_keys($columns), $values),
            );
            $row['email'] = $row['email'] ? strtolower($row['email']) : null;
            $rows[$number] = [...$row, 'role' => $role];
        }
        if ($rows === []) {
            $this->fail('File tidak berisi data.');
        }

        return $rows;
    }

    /**
     * @param  array<string, string>  $columns
     * @param  list<string>  $textFields
     */
    private function writeTemplateFile(string $path, array $columns, array $textFields): void
    {
        $writer = new Writer;
        $writer->openToFile($path);
        try {
            $writer->addRow(Row::fromValues(array_values($columns)));
            $columnStyles = [];
            foreach (array_keys($columns) as $index => $field) {
                if (in_array($field, $textFields, true)) {
                    $columnStyles[$index] = new Style(format: '@');
                }
            }
            $blankValues = array_fill(0, count($columns), '');
            for ($row = 0; $row < self::MAX_ROWS; $row++) {
                $writer->addRow(
                    Row::fromValuesWithStyles(
                        $blankValues,
                        columnStyles: $columnStyles,
                    ),
                );
            }
        } finally {
            $writer->close();
        }
    }

    /**
     * @param  array<int, array<int, string>>  $lines
     * @param  array<string, string>  $columns
     */
    private function validateHeader(array $lines, array $columns): void
    {
        $header = $lines[1] ?? [];
        while ($header !== [] && $header[array_key_last($header)] === '') {
            array_pop($header);
        }
        if (array_values($header) !== array_values($columns)) {
            $this->fail('Kolom tidak sesuai template. Gunakan template Excel yang disediakan.');
        }
    }

    /**
     * @param  list<string>  $values
     */
    private function validateExtraColumns(array $values, int $columnCount, int $number): void
    {
        foreach (array_slice($values, $columnCount) as $value) {
            if ($value !== '') {
                $this->fail("Baris {$number} memiliki data pada kolom tambahan yang tidak dikenali.");
            }
        }
    }

    /**
     * @param  array<int, string>  $textColumns
     * @return array<int, list<string>>
     */
    private function lines(string $path, array $textColumns = []): array
    {
        $reader = new Reader;
        $reader->open($path);
        $lines = [];
        $sheetCount = 0;
        $dataRowCount = 0;
        try {
            foreach ($reader->getSheetIterator() as $sheet) {
                $sheetCount++;
                if ($sheetCount > 1) {
                    $this->fail('File Excel hanya boleh memiliki satu worksheet.');
                }
                foreach ($sheet->getRowIterator() as $number => $row) {
                    $number = (int) $number;
                    if ($number > self::MAX_PHYSICAL_ROWS) {
                        $this->fail('Worksheet terlalu panjang. Maksimal 10.000 baris termasuk baris kosong.');
                    }
                    $values = [];
                    foreach ($row->cells as $columnIndex => $cell) {
                        $value = $cell->getValue();
                        if (
                            isset($textColumns[$columnIndex])
                            && $cell instanceof NumericCell
                        ) {
                            $this->fail(
                                "Baris {$number}, kolom {$textColumns[$columnIndex]} harus diformat sebagai Text, bukan Number. Unduh template Excel terbaru dan masukkan ulang nilainya.",
                            );
                        }
                        $values[] = $this->text($value);
                    }
                    if (
                        $number > 1
                        && array_filter($values, static fn (string $value): bool => $value !== '') !== []
                    ) {
                        $dataRowCount++;
                        if ($dataRowCount > self::MAX_ROWS) {
                            $this->fail('Maksimal '.self::MAX_ROWS.' baris data per file.');
                        }
                    }
                    $lines[$number] = $values;
                }
            }
            if ($sheetCount === 0) {
                $this->fail('File Excel tidak memiliki worksheet.');
            }
        } finally {
            $reader->close();
        }

        return $lines;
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
                    $this->fail('Ukuran hasil dekompresi salah satu komponen XLSX melebihi batas 8 MB.');
                }
                if ($size > self::MAX_UNCOMPRESSED_SIZE - $declaredTotal) {
                    $this->fail('Ukuran total hasil dekompresi XLSX melebihi batas 16 MB.');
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
                            $this->fail('Ukuran hasil dekompresi XLSX melebihi batas yang diizinkan.');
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

    private function text(mixed $value): string
    {
        if ($value instanceof DateTimeInterface) {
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
