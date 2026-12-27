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
            ->with(['academicYear', 'homeroomTeacher:id,name', 'activeStudents.studentProfile'])
            ->orderByDesc('academic_year_id')
            ->orderBy('name')
            ->get()
            ->map(fn (SchoolClass $class) => [
                'id' => $class->id,
                'name' => $class->name,
                'level' => $class->level,
                'academic_year' => $class->academicYear->name,
                'homeroom_teacher' => $class->homeroomTeacher?->only(['id', 'name']),
                'students_count' => $class->activeStudents->count(),
                'students' => $class->activeStudents->map(fn (User $student) => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'identifier' => $student->studentProfile?->nis,
                    'remove_url' => route('admin.classes.members.destroy', [$class, $student]),
                ])->values(),
                'members_url' => route('admin.classes.members.store', $class),
                'update_url' => route('admin.classes.update', $class),
                'destroy_url' => route('admin.classes.destroy', $class),
            ]);

        $placements = DB::table('class_members')
            ->join('academic_years', 'academic_years.id', '=', 'class_members.academic_year_id')
            ->where('active_marker', true)
            ->get(['student_id', 'name'])
            ->groupBy('student_id');

        return Inertia::render('admin/classes', [
            'classes' => $classes,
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
        DB::transaction(fn () => SchoolClass::create($this->attributes($request)));

        return to_route('admin.classes.index');
    }

    public function update(SchoolClassRequest $request, SchoolClass $schoolClass): RedirectResponse
    {
        DB::transaction(fn () => $schoolClass->update($this->attributes($request)));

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

        $schoolClass->delete();

        return to_route('admin.classes.index');
    }

    /**
     * @return array{
     *     academic_year_id: int,
     *     name: string,
     *     level: string,
     *     homeroom_teacher_id: int|null
     * }
     */
    private function attributes(SchoolClassRequest $request): array
    {
        $data = $request->validated();
        $year = AcademicYear::firstOrCreate(['name' => $data['academic_year']]);

        return [
            'academic_year_id' => $year->id,
            'name' => $data['name'],
            'level' => $data['level'],
            'homeroom_teacher_id' => isset($data['homeroom_teacher_id'])
                ? (int) $data['homeroom_teacher_id']
                : null,
        ];
    }
}
