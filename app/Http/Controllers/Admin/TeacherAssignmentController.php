<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TeacherAssignmentRequest;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TeacherAssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', TeacherAssignment::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'academic_year_id' => ['nullable', 'integer'],
            'level' => ['nullable', 'in:'.implode(',', SchoolClass::LEVELS)],
        ]);

        $search = trim($filters['search'] ?? '');
        $yearId = $filters['academic_year_id'] ?? null;
        $level = $filters['level'] ?? null;
        $like = "%{$search}%";

        $assignments = TeacherAssignment::query()
            ->with(['teacher:id,name', 'course:id,code,name', 'schoolClass.academicYear'])
            ->when($search !== '', fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereHas('teacher', fn (Builder $q) => $q->where('name', 'like', $like))
                ->orWhereHas('schoolClass', fn (Builder $q) => $q->where('name', 'like', $like))
                ->orWhereHas('course', fn (Builder $q) => $q
                    ->where('name', 'like', $like)
                    ->orWhere('code', 'like', $like))))
            ->when($yearId, fn (Builder $query) => $query
                ->whereHas('schoolClass', fn (Builder $q) => $q->where('academic_year_id', $yearId)))
            ->when($level, fn (Builder $query) => $query
                ->whereHas('schoolClass', fn (Builder $q) => $q->where('level', $level)))
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (TeacherAssignment $assignment) => [
                'id' => $assignment->id,
                'teacher' => $assignment->teacher->only(['id', 'name']),
                'course' => $assignment->course->only(['id', 'code', 'name']),
                'school_class' => $assignment->schoolClass->only(['id', 'name', 'level', 'academic_year_id']),
                'academic_year' => $assignment->schoolClass->academicYear->only(['id', 'name']),
            ]);

        return Inertia::render('admin/assignments', [
            'assignments' => $assignments,
            'filters' => [
                'search' => $search,
                'academic_year_id' => $yearId,
                'level' => $level,
            ],
            'teachers' => User::where('role', UserRole::Guru)
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'courses' => Course::orderBy('name')->get(['id', 'code', 'name']),
            'classes' => SchoolClass::orderBy('name')->get(['id', 'name', 'level', 'academic_year_id']),
            'academicYears' => AcademicYear::orderByDesc('name')->get(['id', 'name']),
        ]);
    }

    public function store(TeacherAssignmentRequest $request): RedirectResponse
    {
        TeacherAssignment::create($request->attributesForSave());

        return back();
    }

    public function update(TeacherAssignmentRequest $request, TeacherAssignment $assignment): RedirectResponse
    {
        $assignment->update($request->attributesForSave());

        return back();
    }

    public function destroy(TeacherAssignment $assignment): RedirectResponse
    {
        Gate::authorize('delete', $assignment);

        $assignment->delete();

        return back();
    }
}
