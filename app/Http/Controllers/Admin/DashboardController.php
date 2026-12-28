<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $activeYear = AcademicYear::query()
            ->where('status', AcademicYear::STATUS_ACTIVE)
            ->first(['id', 'name']);

        $userCounts = User::query()
            ->toBase()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('SUM(CASE WHEN role = ? THEN 1 ELSE 0 END) as teachers', [UserRole::Guru->value])
            ->selectRaw('SUM(CASE WHEN role = ? THEN 1 ELSE 0 END) as students', [UserRole::Murid->value])
            ->first();

        $grades = collect(SchoolClass::LEVELS)->map(function (string $level) use ($activeYear): array {
            $counts = DB::table('school_classes')
                ->leftJoin('class_members', function ($join): void {
                    $join->on('class_members.school_class_id', '=', 'school_classes.id')
                        ->where('class_members.active_marker', true);
                })
                ->where('school_classes.academic_year_id', $activeYear?->id)
                ->where('school_classes.level', $level)
                ->selectRaw('COUNT(DISTINCT school_classes.id) as groups_count')
                ->selectRaw('COUNT(DISTINCT class_members.student_id) as students_count')
                ->first();

            return [
                'name' => "Kelas {$level}",
                'groups' => (int) ($counts->groups_count ?? 0),
                'students' => (int) ($counts->students_count ?? 0),
            ];
        })->values();

        $activeClassCount = $grades->sum('groups');
        $activeStudentCount = $grades->sum('students');

        return Inertia::render('admin/dashboard', [
            'stats' => [
                ['label' => 'Total Pengguna', 'value' => (int) $userCounts->total, 'note' => 'Guru dan Murid'],
                ['label' => 'Total Guru', 'value' => (int) $userCounts->teachers, 'note' => 'Seluruh akun Guru'],
                ['label' => 'Total Murid', 'value' => (int) $userCounts->students, 'note' => 'Seluruh akun Murid'],
                ['label' => 'Total Kelas', 'value' => $activeClassCount, 'note' => $activeYear ? "Tahun Ajaran {$activeYear->name}" : 'Tidak ada Tahun Ajaran aktif'],
                ['label' => 'Mata Pelajaran', 'value' => Course::query()->count(), 'note' => 'Seluruh mata pelajaran'],
            ],
            'academicYear' => $activeYear?->name,
            'grades' => $grades,
            'averageStudentsPerClass' => $activeClassCount > 0
                ? round($activeStudentCount / $activeClassCount, 1)
                : 0,
            'inactiveCount' => User::query()
                ->manageable()
                ->where('is_active', false)
                ->count(),
            'activities' => $this->recentActivities(),
        ]);
    }

    /** @return list<array{id: string, text: string, subject: string, meta: string}> */
    private function recentActivities(): array
    {
        $users = User::query()
            ->manageable()
            ->latest('created_at')
            ->limit(5)
            ->get(['id', 'name', 'role', 'created_at'])
            ->map(fn (User $user): array => [
                'id' => "user-{$user->id}",
                'text' => 'Akun '.($user->role === UserRole::Guru ? 'Guru' : 'Murid').' dibuat:',
                'subject' => $user->name,
                'timestamp' => $user->created_at,
                'meta' => $user->created_at->diffForHumans(),
            ]);

        $promotions = DB::table('promotion_batches')
            ->join('school_classes', 'school_classes.id', '=', 'promotion_batches.source_class_id')
            ->join('academic_years', 'academic_years.id', '=', 'school_classes.academic_year_id')
            ->latest('promotion_batches.processed_at')
            ->limit(5)
            ->get([
                'promotion_batches.id',
                'promotion_batches.processed_at',
                'school_classes.name as class_name',
                'academic_years.name as academic_year',
            ])
            ->map(fn (object $batch): array => [
                'id' => "promotion-{$batch->id}",
                'text' => 'Kenaikan kelas diproses untuk:',
                'subject' => "{$batch->class_name} · {$batch->academic_year}",
                'timestamp' => Carbon::parse($batch->processed_at),
                'meta' => Carbon::parse($batch->processed_at)->diffForHumans(),
            ]);

        $schedules = DB::table('schedules')
            ->join('teacher_assignments', 'teacher_assignments.id', '=', 'schedules.teacher_assignment_id')
            ->join('school_classes', 'school_classes.id', '=', 'teacher_assignments.school_class_id')
            ->latest('schedules.created_at')
            ->limit(5)
            ->get(['schedules.id', 'schedules.created_at', 'school_classes.name as class_name'])
            ->map(fn (object $schedule): array => [
                'id' => "schedule-{$schedule->id}",
                'text' => 'Jadwal dibuat untuk kelas:',
                'subject' => $schedule->class_name,
                'timestamp' => Carbon::parse($schedule->created_at),
                'meta' => Carbon::parse($schedule->created_at)->diffForHumans(),
            ]);

        return array_values($users->concat($promotions)
            ->concat($schedules)
            ->sortByDesc('timestamp')
            ->take(5)
            ->map(fn (array $activity): array => [
                'id' => $activity['id'],
                'text' => $activity['text'],
                'subject' => (string) $activity['subject'],
                'meta' => $activity['meta'],
            ])
            ->values()
            ->all());
    }
}
