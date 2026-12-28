<?php

namespace App\Actions\ClassMembers;

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class TransferStudent
{
    public function handle(SchoolClass $source, SchoolClass $target, User $student): void
    {
        if ($source->id === $target->id) {
            $this->fail('Kelas tujuan harus berbeda dari kelas asal.');
        }
        if ($source->academic_year_id !== $target->academic_year_id) {
            $this->fail('Perpindahan hanya dapat dilakukan dalam Tahun Ajaran yang sama.');
        }
        DB::transaction(function () use ($source, $target, $student): void {
            $year = AcademicYear::query()
                ->whereKey($source->academic_year_id)
                ->lockForUpdate()
                ->firstOrFail();
            if (! in_array($year->status, [
                AcademicYear::STATUS_UPCOMING,
                AcademicYear::STATUS_ACTIVE,
            ], true)) {
                $this->fail('Perpindahan tidak dapat dilakukan pada Tahun Ajaran yang sudah selesai.');
            }
            $classes = SchoolClass::query()
                ->whereIn('id', [$source->id, $target->id])
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $lockedSource = $classes->get($source->id);
            $lockedTarget = $classes->get($target->id);
            if (! $lockedSource || ! $lockedTarget) {
                $this->fail('Kelas asal atau tujuan tidak ditemukan.');
            }
            $lockedStudent = User::query()
                ->whereKey($student->id)
                ->lockForUpdate()
                ->firstOrFail();
            if ($lockedStudent->role !== UserRole::Murid || ! $lockedStudent->is_active) {
                $this->fail('Akun yang dipilih bukan Murid aktif.');
            }
            $membership = DB::table('class_members')
                ->where('school_class_id', $lockedSource->id)
                ->where('academic_year_id', $year->id)
                ->where('student_id', $lockedStudent->id)
                ->where('status', 'active')
                ->where('active_marker', true)
                ->lockForUpdate()
                ->first();
            if (! $membership) {
                $this->fail('Murid bukan anggota aktif kelas asal atau sudah diproses.');
            }
            Gate::authorize('manageMembers', $lockedSource);
            Gate::authorize('manageMembers', $lockedTarget);
            $now = now();
            $updated = DB::table('class_members')
                ->where('id', $membership->id)
                ->where('active_marker', true)
                ->update([
                    'status' => 'transferred',
                    'active_marker' => null,
                    'ended_at' => $now->toDateString(),
                    'updated_at' => $now,
                ]);
            if ($updated !== 1) {
                $this->fail('Keanggotaan Murid sudah berubah. Muat ulang daftar kelas.');
            }
            $lockedTarget->enrollStudents([$lockedStudent->id]);
        }, 3);
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages([
            'student' => $message,
        ]);
    }
}
