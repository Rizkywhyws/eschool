<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeacherAssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'academic_year_id' => [
                'nullable',
                'integer',
                'exists:academic_years,id',
            ],
            'level' => ['nullable', 'in:X,XI,XII'],
        ]);

        $search = trim($validated['search'] ?? '');
        $academicYearId = $validated['academic_year_id'] ?? null;
        $level = $validated['level'] ?? null;

        $assignments = TeacherAssignment::query()
            ->with([
                'teacher:id,name',
                'course:id,code,name',
                'schoolClass:id,academic_year_id,name,level',
                'schoolClass.academicYear:id,name',
            ])
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query
                        ->whereHas('teacher', function (Builder $query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('course', function (Builder $query) use ($search) {
                            $query
                                ->where('name', 'like', "%{$search}%")
                                ->orWhere('code', 'like', "%{$search}%");
                        })
                        ->orWhereHas('schoolClass', function (Builder $query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($academicYearId, function (Builder $query) use ($academicYearId) {
                $query->whereHas('schoolClass', function (Builder $query) use ($academicYearId) {
                    $query->where('academic_year_id', $academicYearId);
                });
            })
            ->when($level, function (Builder $query) use ($level) {
                $query->whereHas('schoolClass', function (Builder $query) use ($level) {
                    $query->where('level', $level);
                });
            })
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/assignments', [
            'assignments' => $assignments,

            'teachers' => User::query()
                ->where('role', UserRole::Guru->value)
                ->orderBy('name')
                ->get(['id', 'name']),

            'courses' => Course::query()
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'classes' => SchoolClass::query()
                ->orderBy('level')
                ->orderBy('name')
                ->get(['id', 'name', 'level']),

            'academicYears' => AcademicYear::query()
                ->orderByDesc('name')
                ->get(['id', 'name']),

            'filters' => [
                'search' => $search,
                'academic_year_id' => $academicYearId
                    ? (string) $academicYearId
                    : null,
                'level' => $level,
            ],
        ]);
    }
}
