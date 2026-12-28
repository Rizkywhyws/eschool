<?php

namespace App\Actions\Promotions;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PromoteStudents
{
    private const STATUSES = [
        'promote' => 'promoted',
        'repeat' => 'retained',
        'transfer' => 'transferred',
        'graduate' => 'graduated',
    ];

    /**
     * @param  list<array{student_id: int, action: string, target_class?: string|null}>  $decisions
     *
     * @throws ValidationException
     */
    public function handle(SchoolClass $source, AcademicYear $targetYear, array $decisions, int $adminId): void
    {
        DB::transaction(function () use ($source, $targetYear, $decisions, $adminId) {

            AcademicYear::whereKey($source->academic_year_id)->lockForUpdate()->first();

            $members = $source->activeStudents()->pluck('users.id')->all();
            $targets = SchoolClass::where('academic_year_id', $targetYear->id)->get()->keyBy('name');

            $batchId = DB::table('promotion_batches')->insertGetId([
                'source_class_id' => $source->id,
                'target_academic_year_id' => $targetYear->id,
                'processed_by' => $adminId,
                'processed_at' => now(),
            ]);

            foreach ($decisions as $decision) {
                $studentId = (int) $decision['student_id'];
                $action = $decision['action'];

                if (! in_array($studentId, $members, true)) {
                    $this->fail('Ada murid yang bukan anggota kelas asal.');
                }

                $processed = DB::table('promotion_records')
                    ->where('student_id', $studentId)
                    ->where('source_academic_year_id', $source->academic_year_id)
                    ->where('processed_marker', true)
                    ->exists();

                if ($processed) {
                    $this->fail('Ada murid yang sudah diproses.');
                }

                $target = $this->resolveTarget($source, $action, $targets->get($decision['target_class'] ?? ''));

                if ($target) {
                    $alreadyPlaced = DB::table('class_members')
                        ->where('student_id', $studentId)
                        ->where('academic_year_id', $targetYear->id)
                        ->where('active_marker', true)
                        ->exists();

                    if ($alreadyPlaced) {
                        $this->fail('Ada murid yang sudah punya kelas di tahun ajaran tujuan.');
                    }

                    $target->enrollStudents([$studentId]);
                }

                if ($action !== 'exclude') {
                    $membershipUpdates = [
                        'status' => self::STATUSES[$action],
                        'updated_at' => now(),
                    ];

                    if ($action === 'graduate') {
                        $membershipUpdates['active_marker'] = null;
                        $membershipUpdates['ended_at'] = now()->toDateString();
                    }

                    DB::table('class_members')
                        ->where('school_class_id', $source->id)
                        ->where('student_id', $studentId)
                        ->where('active_marker', true)
                        ->update($membershipUpdates);
                }

                DB::table('promotion_records')->insert([
                    'promotion_batch_id' => $batchId,
                    'student_id' => $studentId,
                    'source_academic_year_id' => $source->academic_year_id,
                    'target_class_id' => $target?->id,
                    'action' => $action,
                    'processed_marker' => true,
                ]);
            }
        });
    }

    private function resolveTarget(SchoolClass $source, string $action, ?SchoolClass $target): ?SchoolClass
    {
        $levels = array_flip(SchoolClass::LEVELS);
        $from = $levels[$source->level];

        if ($action === 'exclude') {
            return null;
        }

        if ($action === 'graduate') {
            if ($source->level !== 'XII') {
                $this->fail('Hanya murid kelas XII yang bisa diluluskan.');
            }

            return null;
        }

        if (! $target) {
            $this->fail('Kelas tujuan tidak ada di tahun ajaran tujuan.');
        }

        $step = $levels[$target->level] - $from;
        $allowed = ['promote' => [1], 'repeat' => [0], 'transfer' => [0, 1]][$action];

        if (! in_array($step, $allowed, true)) {
            $this->fail("Tingkat kelas {$target->name} tidak sesuai dengan tindakan yang dipilih.");
        }

        return $target;
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['promotion' => $message]);
    }
}
