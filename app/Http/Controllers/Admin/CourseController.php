<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CourseRequest;
use App\Models\Course;
use App\Models\TeacherAssignment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    private const SORTS = [
        'name_asc' => ['name', 'asc'],
        'name_desc' => ['name', 'desc'],
        'code_asc' => ['code', 'asc'],
        'code_desc' => ['code', 'desc'],
    ];

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Course::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', Rule::in(array_keys(self::SORTS))],
        ]);

        $search = trim($filters['search'] ?? '');
        $sort = $filters['sort'] ?? 'name_asc';

        return Inertia::render('admin/courses', [
            'courses' => Course::query()
                ->select(['id', 'code', 'name'])
                ->when($search !== '', fn ($query) => $query->where(
                    fn ($query) => $query
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%"),
                ))
                ->orderBy(...self::SORTS[$sort])
                ->paginate(10)
                ->withQueryString(),
            'filters' => ['search' => $search, 'sort' => $sort],
        ]);
    }

    public function store(CourseRequest $request): RedirectResponse
    {
        Course::create($request->validated());

        return back();
    }

    public function update(CourseRequest $request, Course $course): RedirectResponse
    {
        $course->update($request->validated());

        return back();
    }

    public function destroy(Course $course): RedirectResponse
    {
        Gate::authorize('delete', $course);
        if (TeacherAssignment::where('course_id', $course->id)->exists()) {
            return back()->withErrors(['course' => 'Mata pelajaran sudah dipakai dalam penugasan.']);
        }
        $course->delete();

        return back();
    }
}
