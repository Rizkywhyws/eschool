<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ScheduleRequest;
use App\Models\AcademicYear;
use App\Models\Schedule;
use App\Models\TeacherAssignment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Schedule::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'class_id' => ['nullable', 'integer'],
            'teacher_id' => ['nullable', 'integer'],
            'course_id' => ['nullable', 'integer'],
            'day' => ['nullable', 'integer', 'between:1,6'],
        ]);

        $search = trim($filters['search'] ?? '');
        $like = "%{$search}%";

        $schedules = Schedule::query()
            ->with(['assignment.teacher:id,name', 'assignment.course', 'assignment.schoolClass.academicYear'])
            ->when($filters['day'] ?? null, fn (Builder $q, $day) => $q->where('day', $day))
            ->when($filters['class_id'] ?? null, fn (Builder $q, $id) => $q->whereRelation('assignment', 'school_class_id', $id))
            ->when($filters['teacher_id'] ?? null, fn (Builder $q, $id) => $q->whereRelation('assignment', 'teacher_id', $id))
            ->when($filters['course_id'] ?? null, fn (Builder $q, $id) => $q->whereRelation('assignment', 'course_id', $id))
            ->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $q) => $q
                ->where('room', 'like', $like)
                ->orWhereHas('assignment.teacher', fn (Builder $t) => $t->where('name', 'like', $like))
                ->orWhereHas('assignment.course', fn (Builder $c) => $c->where('name', 'like', $like))))
            ->orderBy('day')
            ->orderBy('start_time')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Schedule $schedule) => [
                'id' => $schedule->id,
                'day' => (int) $schedule->day,
                'start_time' => substr($schedule->start_time, 0, 5),
                'end_time' => substr($schedule->end_time, 0, 5),
                'room' => $schedule->room,
                'assignment' => $this->option($schedule->assignment),
            ]);

        return Inertia::render('admin/schedules', [
            'schedules' => $schedules,
            'filters' => (object) $filters,
            'assignments' => TeacherAssignment::with(['teacher:id,name', 'course', 'schoolClass.academicYear'])
                ->get()
                ->map(fn (TeacherAssignment $a) => $this->option($a)),
        ]);
    }

    public function store(ScheduleRequest $request): RedirectResponse
    {
        $this->save(new Schedule, $request->attributesForSave());

        return back();
    }

    public function update(ScheduleRequest $request, Schedule $schedule): RedirectResponse
    {
        $this->save($schedule, $request->attributesForSave());

        return back();
    }

    public function destroy(Schedule $schedule): RedirectResponse
    {
        Gate::authorize('delete', $schedule);

        $schedule->delete();

        return back();
    }

    /**
     * @param array{
     *     teaching_assignment_id: int|string,
     *     day: int|string,
     *     start_time: string,
     *     end_time: string,
     *     room?: string|null
     * } $data
     *
     * @throws ValidationException Jika jadwal kelas atau guru bentrok.
     */
    private function save(Schedule $schedule, array $data): void
    {
        $data['teacher_assignment_id'] = $data['teaching_assignment_id'];
        $data['start_time'] .= ':00';
        $data['end_time'] .= ':00';

        DB::transaction(function () use ($schedule, $data) {
            $assignment = TeacherAssignment::with('schoolClass')->findOrFail($data['teacher_assignment_id']);
            $yearId = $assignment->schoolClass->academic_year_id;

            AcademicYear::whereKey($yearId)->lockForUpdate()->first();

            $overlaps = Schedule::query()
                ->where('day', $data['day'])
                ->where('start_time', '<', $data['end_time'])
                ->where('end_time', '>', $data['start_time'])
                ->when($schedule->exists, fn (Builder $q) => $q->whereKeyNot($schedule->getKey()))
                ->whereHas('assignment.schoolClass', fn (Builder $q) => $q->where('academic_year_id', $yearId));

            if ((clone $overlaps)->whereRelation('assignment', 'school_class_id', $assignment->school_class_id)->exists()) {
                throw ValidationException::withMessages(['start_time' => 'Kelas sudah punya pelajaran pada waktu ini.']);
            }

            if ($overlaps->whereRelation('assignment', 'teacher_id', $assignment->teacher_id)->exists()) {
                throw ValidationException::withMessages(['start_time' => 'Guru sedang mengajar pada waktu ini.']);
            }

            $schedule->fill($data)->save();
        });
    }

    /**
     * @return array{
     *     id: int,
     *     class_id: int,
     *     class_name: string,
     *     academic_year: string,
     *     course_id: int,
     *     course_name: string,
     *     teacher_id: int,
     *     teacher_name: string
     * }
     */
    private function option(TeacherAssignment $a): array
    {
        return [
            'id' => $a->id,
            'class_id' => $a->school_class_id,
            'class_name' => $a->schoolClass->name,
            'academic_year' => $a->schoolClass->academicYear->name,
            'course_id' => $a->course_id,
            'course_name' => $a->course->name,
            'teacher_id' => $a->teacher_id,
            'teacher_name' => $a->teacher->name,
        ];
    }
}
