<?php

namespace App\Services;

use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;
use Throwable;

class UserSpreadsheet
{
    public const MAX_ROWS = 100;

    private const COLUMNS = [
        'guru' => ['name' => 'Nama Lengkap', 'email' => 'Email', 'nip' => 'NIP', 'phone' => 'Telepon', 'address' => 'Alamat'],
        'murid' => ['name' => 'Nama Lengkap', 'email' => 'Email', 'nis' => 'NIS', 'nisn' => 'NISN', 'phone' => 'Telepon', 'major' => 'Jurusan'],
    ];

    public function writeTemplate(string $role, string $path): void
    {
        $writer = new Writer;
        $writer->openToFile($path);
        $writer->addRow(Row::fromValues(array_values(self::COLUMNS[$role])));
        $writer->close();
    }

    /** @return array<int, array<string, ?string>> Kunci array = nomor baris Excel. */
    public function read(string $path, string $role): array
    {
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
            $values = array_slice(array_pad($values, count($columns), ''), 0, count($columns));

            if (implode('', $values) === '') {
                continue;
            }

            $row = array_map(fn (string $v) => $v === '' ? null : $v, array_combine(array_keys($columns), $values));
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

                    // Berhenti lebih awal agar file raksasa tidak memenuhi memori.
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
        throw ValidationException::withMessages(['file' => $message]);
    }
}
