<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SchoolClassRequest;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class SchoolClassController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', SchoolClass::class);
        $classes = SchoolClass::query()
            ->with(['academicYear:id,name,status', 'homeroomTeacher:id,name', 'activeStudents.studentProfile'])
            ->orderByDesc('academic_year_id')
            ->orderBy('name')
            ->get();
        $classesByYear = $classes->groupBy('academic_year_id');
        $classData = $classes->map(function (SchoolClass $class) use ($classesByYear) {
            $transferTargets = in_array($class->academicYear->status, [
                AcademicYear::STATUS_UPCOMING,
                AcademicYear::STATUS_ACTIVE,
            ], true)
                ? $classesByYear->get($class->academic_year_id, collect())
                    ->reject(fn (SchoolClass $target) => $target->id === $class->id)
                    ->map(fn (SchoolClass $target) => [
                        'id' => $target->id,
                        'name' => $target->name,
                        'level' => $target->level,
                    ])
                    ->values()
                : collect();

            return [
                'id' => $class->id,
                'name' => $class->name,
                'level' => $class->level,
                'academic_year_id' => $class->academic_year_id,
                'academic_year' => $class->academicYear->name,
                'academic_year_status' => $class->academicYear->status,
                'homeroom_teacher' => $class->homeroomTeacher?->only(['id', 'name']),
                'students_count' => $class->activeStudents->count(),
                'students' => $class->activeStudents->map(fn (User $student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'identifier' => $student->studentProfile?->nis,
                    'remove_url' => route('admin.classes.members.destroy', [$class, $student]),
                    'transfer_url' => route('admin.classes.members.transfer', [$class, $student]),
                ])->values(),
                'transfer_targets' => $transferTargets,
                'members_url' => route('admin.classes.members.store', $class),
                'update_url' => route('admin.classes.update', $class),
                'destroy_url' => route('admin.classes.destroy', $class),
            ];
        });
        $placements = DB::table('class_members')
            ->join('academic_years', 'academic_years.id', '=', 'class_members.academic_year_id')
            ->where('active_marker', true)
            ->get(['student_id', 'name'])
            ->groupBy('student_id');

        return Inertia::render('admin/classes', [
            'classes' => $classData,
            'academicYears' => AcademicYear::query()
                ->orderByDesc('start_date')
                ->orderByDesc('id')
                ->get(['id', 'name', 'status'])
                ->map(fn (AcademicYear $year) => [
                    'id' => $year->id,
                    'name' => $year->name,
                    'status' => $year->status,
                ])
                ->values(),
            'students' => User::query()
                ->where('role', UserRole::Murid)
                ->where('is_active', true)
                ->with('studentProfile')
                ->orderBy('name')
                ->get()
                ->map(fn (User $student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'identifier' => $student->studentProfile?->nis,
                    'major' => $student->studentProfile?->major,
                    'placed_years' => $placements->get($student->id)?->pluck('name')->values() ?? [],
                ]),
            'teachers' => User::query()
                ->where('role', UserRole::Guru)
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'storeUrl' => route('admin.classes.store'),
        ]);
    }

    public function store(SchoolClassRequest $request): RedirectResponse
    {
        DB::transaction(fn () => SchoolClass::create($request->validated()));

        return to_route('admin.classes.index');
    }

    public function update(SchoolClassRequest $request, SchoolClass $schoolClass): RedirectResponse
    {
        DB::transaction(fn () => $schoolClass->update($request->validated()));

        return to_route('admin.classes.index');
    }

    public function destroy(SchoolClass $schoolClass): RedirectResponse
    {
        Gate::authorize('delete', $schoolClass);
        if (TeacherAssignment::where('school_class_id', $schoolClass->id)->exists()) {
            return back()->withErrors(['class' => 'Kelas sudah memiliki penugasan guru.']);
        }
        if (DB::table('class_members')->where('school_class_id', $schoolClass->id)->exists()) {
            return back()->withErrors(['class' => 'Kelas sudah memiliki anggota atau riwayat, jadi tidak bisa dihapus.']);
        }
        $hasPromotionHistory = DB::table('promotion_batches')
            ->where('source_class_id', $schoolClass->id)
            ->exists()
            || DB::table('promotion_records')
                ->where('target_class_id', $schoolClass->id)
                ->exists();
        if ($hasPromotionHistory) {
            return back()->withErrors(['class' => 'Kelas sudah memiliki riwayat kenaikan kelas dan tidak bisa dihapus.']);
        }
        $schoolClass->delete();

        return to_route('admin.classes.index');
    }
}
