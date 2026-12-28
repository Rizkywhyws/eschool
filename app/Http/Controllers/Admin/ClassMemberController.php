<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ClassMembers\TransferStudent;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use App\Models\User;
use App\Services\UserSpreadsheet;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ClassMemberController extends Controller
{
    public function __construct(
        private UserSpreadsheet $spreadsheet,
    ) {}

    public function store(Request $request, SchoolClass $schoolClass): RedirectResponse
    {
        Gate::authorize('manageMembers', $schoolClass);
        $data = $request->validate([
            'student_ids' => ['required', 'array', 'min:1', 'max:100'],
            'student_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('users', 'id')
                    ->where('role', 'murid')
                    ->where('is_active', true),
            ],
        ]);
        try {
            DB::transaction(
                fn () => $schoolClass->enrollStudents($data['student_ids']),
            );
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'student_ids' => 'Ada murid yang sudah punya kelas di tahun ajaran ini.',
            ]);
        }

        return back();
    }

    public function destroy(SchoolClass $schoolClass, User $student): RedirectResponse
    {
        Gate::authorize('manageMembers', $schoolClass);
        abort_unless($student->role === UserRole::Murid, 404);
        $updated = DB::table('class_members')
            ->where('school_class_id', $schoolClass->id)
            ->where('student_id', $student->id)
            ->where('status', 'active')
            ->where('active_marker', true)
            ->update([
                'status' => 'removed',
                'active_marker' => null,
                'ended_at' => now()->toDateString(),
                'updated_at' => now(),
            ]);
        abort_if($updated === 0, 404);

        return back();
    }

    public function transfer(
        Request $request,
        SchoolClass $schoolClass,
        User $student,
        TransferStudent $transferStudent,
    ): RedirectResponse {
        Gate::authorize('manageMembers', $schoolClass);
        abort_unless(
            $student->role === UserRole::Murid && $student->is_active,
            404,
        );
        $data = $request->validate([
            'target_class_id' => [
                'required',
                'integer',
                Rule::exists('school_classes', 'id')
                    ->where('academic_year_id', $schoolClass->academic_year_id),
                Rule::notIn([$schoolClass->id]),
            ],
        ]);
        $target = SchoolClass::query()->findOrFail((int) $data['target_class_id']);
        Gate::authorize('manageMembers', $target);
        try {
            $transferStudent->handle($schoolClass, $target, $student);
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'target_class_id' => 'Murid sudah memiliki penempatan aktif pada Tahun Ajaran ini.',
            ]);
        }

        return back()->with(
            'success',
            "{$student->name} berhasil dipindahkan dari {$schoolClass->name} ke {$target->name}.",
        );
    }

    public function downloadTemplate(SchoolClass $schoolClass): BinaryFileResponse
    {
        Gate::authorize('manageMembers', $schoolClass);
        $path = tempnam(sys_get_temp_dir(), 'class-members');
        $this->spreadsheet->writeClassMemberTemplate($path);

        return response()
            ->download($path, 'template-anggota-kelas.xlsx')
            ->deleteFileAfterSend();
    }

    public function previewImport(Request $request, SchoolClass $schoolClass): JsonResponse
    {
        Gate::authorize('manageMembers', $schoolClass);
        $result = $this->analyzeImport($request, $schoolClass);

        return response()->json($result['preview']);
    }

    public function import(Request $request, SchoolClass $schoolClass): RedirectResponse
    {
        Gate::authorize('manageMembers', $schoolClass);
        $result = $this->analyzeImport($request, $schoolClass);
        $studentIds = $result['student_ids'];
        if (count($studentIds) !== $result['preview']['total_count']) {
            return back()
                ->with('member_import_preview', $result['preview'])
                ->withErrors([
                    'file' => 'Import dibatalkan karena terdapat baris yang tidak valid. Perbaiki file dan unggah ulang.',
                ]);
        }
        try {
            DB::transaction(
                fn () => $schoolClass->enrollStudents($studentIds),
            );
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'file' => 'Sebagian murid sudah terdaftar di kelas lain pada tahun ajaran ini. Silakan unggah ulang dan periksa preview.',
            ]);
        }
        $imported = count($studentIds);
        $skipped = $result['preview']['skipped_count'];
        $message = "{$imported} murid berhasil ditambahkan ke kelas {$schoolClass->name}.";
        if ($skipped > 0) {
            $message .= " {$skipped} baris dilewati karena tidak memenuhi validasi.";
        }

        return back()->with('success', $message);
    }

    /**
     * @return array{
     *     student_ids: list<int>,
     *     preview: array{
     *         rows: list<array{
     *             number: int,
     *             nisn: string,
     *             name: string,
     *             email: string,
     *             status: string,
     *             message: string,
     *             is_valid: bool
     *         }>,
     *         total_count: int,
     *         ready_count: int,
     *         skipped_count: int
     *     }
     * }
     */
    private function analyzeImport(Request $request, SchoolClass $schoolClass): array
    {
        $validated = $request->validate([
            'file' => [
                'required',
                'file',
                'extensions:xlsx',
                'mimes:xlsx',
                'max:2048',
            ],
        ]);
        $rows = $this->spreadsheet->readClassMembers(
            $validated['file']->getRealPath(),
        );
        $nisnCounts = [];
        foreach ($rows as $row) {
            $nisn = $row['nisn'] ?? '';
            if ($nisn !== '') {
                $nisnCounts[$nisn] = ($nisnCounts[$nisn] ?? 0) + 1;
            }
        }
        $validNisns = [];
        foreach (array_keys($nisnCounts) as $nisn) {
            $nisn = (string) $nisn;
            if (preg_match('/^\d{10}$/', $nisn)) {
                $validNisns[] = $nisn;
            }
        }
        $profiles = DB::table('student_profiles')
            ->join('users', 'users.id', '=', 'student_profiles.user_id')
            ->whereIn('student_profiles.nisn', $validNisns)
            ->get([
                'student_profiles.nisn',
                'users.id as student_id',
                'users.name',
                'users.email',
                'users.role',
                'users.is_active',
            ])
            ->keyBy(fn (object $profile): string => (string) $profile->nisn);
        $studentIds = $profiles
            ->pluck('student_id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->unique()
            ->values()
            ->all();
        $memberships = DB::table('class_members')
            ->where('academic_year_id', $schoolClass->academic_year_id)
            ->whereIn('student_id', $studentIds)
            ->where('active_marker', true)
            ->get(['student_id', 'school_class_id'])
            ->keyBy(fn (object $membership): string => (string) $membership->student_id);
        $graduatedIds = DB::table('promotion_records')
            ->whereIn('student_id', $studentIds)
            ->where('action', 'graduate')
            ->pluck('student_id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();
        $previewRows = [];
        $readyStudentIds = [];
        foreach ($rows as $number => $row) {
            $nisn = $row['nisn'] ?? '';
            $profile = $profiles->get($nisn);
            $status = 'ready';
            $message = 'Siap ditambahkan.';
            if (! preg_match('/^\d{10}$/', $nisn)) {
                $status = 'invalid_nisn';
                $message = 'NISN harus terdiri dari 10 digit angka.';
            } elseif (($nisnCounts[$nisn] ?? 0) > 1) {
                $status = 'duplicate';
                $message = 'NISN muncul lebih dari satu kali dalam file.';
            } elseif ($profile === null) {
                $status = 'not_found';
                $message = 'NISN tidak ditemukan dalam data murid.';
            } elseif ($profile->role !== 'murid') {
                $status = 'invalid_role';
                $message = 'Akun yang terkait dengan NISN bukan akun murid.';
            } elseif (! (bool) $profile->is_active) {
                $status = 'inactive';
                $message = 'Akun murid sedang tidak aktif.';
            } elseif (in_array((int) $profile->student_id, $graduatedIds, true)) {
                $status = 'graduated';
                $message = 'Murid sudah berstatus lulus.';
            } else {
                $membership = $memberships->get((string) $profile->student_id);
                if ($membership !== null) {
                    if ((int) $membership->school_class_id === $schoolClass->id) {
                        $status = 'already_in_class';
                        $message = 'Murid sudah menjadi anggota kelas ini.';
                    } else {
                        $status = 'assigned_elsewhere';
                        $message = 'Murid sudah terdaftar di kelas lain pada tahun ajaran ini.';
                    }
                }
            }
            $isValid = $status === 'ready';
            if ($isValid) {
                $readyStudentIds[] = (int) $profile->student_id;
            }
            $previewRows[] = [
                'number' => $number,
                'nisn' => $nisn,
                'name' => $profile->name ?? '-',
                'email' => $profile->email ?? '-',
                'status' => $status,
                'message' => $message,
                'is_valid' => $isValid,
            ];
        }
        $totalCount = count($previewRows);
        $readyCount = count($readyStudentIds);

        return [
            'student_ids' => $readyStudentIds,
            'preview' => [
                'rows' => $previewRows,
                'total_count' => $totalCount,
                'ready_count' => $readyCount,
                'skipped_count' => $totalCount - $readyCount,
            ],
        ];
    }
}
