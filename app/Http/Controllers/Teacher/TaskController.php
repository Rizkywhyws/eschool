<?php

namespace App\Http\Controllers\Teacher;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\GradeTaskSubmissionRequest;
use App\Http\Requests\Teacher\TaskRequest;
use App\Models\Task;
use App\Models\TaskSubmission;
use App\Models\TaskSubmissionGradeHistory;
use App\Models\TeacherAssignment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TaskController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Task::class);
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:draft,published'],
            'assignment_id' => ['nullable', 'integer'],
        ]);
        $teacherId = $request->user()->id;

        $tasks = Task::query()
            ->with(['assignment.course:id,name,code', 'assignment.schoolClass:id,name,academic_year_id', 'assignment.schoolClass.academicYear:id,name'])
            ->withCount(['submissions as submissions_count' => fn (Builder $query) => $query->where('current_marker', true)])
            ->whereHas('assignment', fn (Builder $query) => $query->where('teacher_id', $teacherId))
            ->when(($search = trim($filters['search'] ?? '')) !== '', fn (Builder $query) => $query->where(
                fn (Builder $query) => $query->where('title', 'like', "%{$search}%")
                    ->orWhere('instructions', 'like', "%{$search}%"),
            ))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['assignment_id'] ?? null, fn (Builder $query, int $assignmentId) => $query->where('teacher_assignment_id', $assignmentId))
            ->latest('updated_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Task $task): array => $this->taskData($task));

        return Inertia::render('teacher/assignments', [
            'tasks' => $tasks,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'assignment_id' => $filters['assignment_id'] ?? '',
            ],
            'assignments' => $this->assignmentOptions($teacherId),
        ]);
    }

    public function show(Request $request, int $task): Response
    {
        $task = Task::query()
            ->with(['assignment.course:id,name,code', 'assignment.schoolClass:id,name,academic_year_id', 'assignment.schoolClass.academicYear:id,name'])
            ->withCount(['submissions as submissions_count' => fn (Builder $query) => $query->where('current_marker', true)])
            ->findOrFail($task);
        Gate::authorize('view', $task);

        $members = User::query()
            ->where('role', UserRole::Murid)
            ->whereHas('schoolClasses', fn (Builder $query) => $query
                ->where('school_classes.id', $task->assignment->school_class_id)
                ->where('class_members.academic_year_id', $task->assignment->schoolClass->academic_year_id)
                ->where('class_members.status', 'active')
                ->where('class_members.active_marker', true))
            ->with('studentProfile:id,user_id,nis')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        $currentSubmissions = TaskSubmission::query()
            ->with('student:id,name')
            ->where('task_id', $task->id)
            ->where('current_marker', true)
            ->whereIn('student_id', $members->getCollection()->modelKeys())
            ->get()
            ->keyBy('student_id');

        $students = $members->through(function (User $student) use ($currentSubmissions, $task): array {
            /** @var TaskSubmission|null $submission */
            $submission = $currentSubmissions->get($student->id);

            return [
                'id' => $student->id,
                'name' => $student->name,
                'nis' => $student->studentProfile?->nis,
                'submission' => $submission === null ? null : [
                    'id' => $submission->id,
                    'version' => $submission->version,
                    'submitted_at' => $submission->submitted_at->format('d M Y H:i'),
                    'is_late' => $submission->is_late,
                    'grading_status' => $submission->grading_status,
                    'publication_status' => $submission->publication_status,
                    'score' => $submission->score,
                    'detail_url' => route('teacher.assignments.submissions.show', [$task, $submission]),
                ],
            ];
        });

        return Inertia::render('teacher/assignment-detail', [
            'task' => $this->taskData($task),
            'students' => $students,
            'assignments' => $this->assignmentOptions($request->user()->id),
        ]);
    }

    public function store(TaskRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $paths = $this->storeAttachments($request, (int) $data['teacher_assignment_id']);

        try {
            $task = Task::create([
                'teacher_assignment_id' => $data['teacher_assignment_id'],
                'title' => $data['title'],
                'instructions' => $data['instructions'],
                'due_at' => $data['due_at'],
                'attachment_paths' => $paths,
                'submission_mode' => $data['submission_mode'],
                'status' => $data['status'],
            ]);
        } catch (\Throwable $exception) {
            $this->deleteFiles($paths);

            throw $exception;
        }

        return to_route('teacher.assignments.show', $task)->with('success', 'Tugas berhasil dibuat.');
    }

    public function update(TaskRequest $request, int $task): RedirectResponse
    {
        $task = Task::query()->findOrFail($task);
        Gate::authorize('update', $task);
        $data = $request->validated();
        $newPaths = $this->storeAttachments($request, (int) $data['teacher_assignment_id']);
        $oldPaths = $task->attachment_paths ?? [];

        try {
            DB::transaction(function () use ($task, $data, $newPaths): void {
                $lockedTask = Task::query()->lockForUpdate()->findOrFail($task->id);
                Gate::authorize('update', $lockedTask);
                $hasSubmissions = $lockedTask->submissions()->exists();

                if (
                    $lockedTask->teacher_assignment_id !== (int) $data['teacher_assignment_id']
                    && $hasSubmissions
                ) {
                    throw ValidationException::withMessages([
                        'teacher_assignment_id' => 'Penugasan tugas tidak dapat diubah setelah ada pengumpulan Murid.',
                    ]);
                }

                if ($hasSubmissions && $lockedTask->submission_mode !== $data['submission_mode']) {
                    throw ValidationException::withMessages([
                        'submission_mode' => 'Jenis pengumpulan tidak dapat diubah setelah Murid mulai mengumpulkan.',
                    ]);
                }

                if ($hasSubmissions && ! Carbon::parse($data['due_at'])->equalTo($lockedTask->due_at)) {
                    throw ValidationException::withMessages([
                        'due_at' => 'Tenggat tidak dapat diubah setelah Murid mulai mengumpulkan.',
                    ]);
                }

                $attachments = array_values(array_diff(
                    $lockedTask->attachment_paths ?? [],
                    $this->pathsAtIndexes($lockedTask->attachment_paths ?? [], $data['remove_attachments'] ?? []),
                ));

                $lockedTask->update([
                    'teacher_assignment_id' => $data['teacher_assignment_id'],
                    'title' => $data['title'],
                    'instructions' => $data['instructions'],
                    'due_at' => $data['due_at'],
                    'attachment_paths' => [...$attachments, ...$newPaths],
                    'submission_mode' => $data['submission_mode'],
                    'status' => $data['status'],
                ]);
            });
        } catch (\Throwable $exception) {
            $this->deleteFiles($newPaths);

            throw $exception;
        }

        $retainedPaths = array_values(array_diff(
            $oldPaths,
            $this->pathsAtIndexes($oldPaths, $data['remove_attachments'] ?? []),
        ));
        $this->deleteFiles(array_values(array_diff($oldPaths, $retainedPaths)));

        return to_route('teacher.assignments.show', $task)->with('success', 'Tugas berhasil diperbarui.');
    }

    public function destroy(int $task): RedirectResponse
    {
        $task = Task::query()->findOrFail($task);
        $paths = [];
        DB::transaction(function () use ($task, &$paths): void {
            $lockedTask = Task::query()->lockForUpdate()->findOrFail($task->id);
            Gate::authorize('delete', $lockedTask);

            if ($lockedTask->submissions()->exists()) {
                throw ValidationException::withMessages([
                    'task' => 'Tugas dengan pengumpulan Murid tidak dapat dihapus agar riwayat pengerjaan tetap tersimpan.',
                ]);
            }

            $paths = $lockedTask->attachment_paths ?? [];
            $lockedTask->delete();
        });
        $this->deleteFiles($paths);

        return to_route('teacher.assignments')->with('success', 'Tugas berhasil dihapus.');
    }

    public function submission(int $task, int $submission): Response
    {
        $task = Task::query()
            ->with('assignment.schoolClass.academicYear')
            ->withCount(['submissions as submissions_count' => fn (Builder $query) => $query->where('current_marker', true)])
            ->findOrFail($task);
        Gate::authorize('view', $task);
        $submission = TaskSubmission::query()
            ->with(['student:id,name', 'grader:id,name', 'gradeHistory.teacher:id,name'])
            ->where('task_id', $task->id)
            ->findOrFail($submission);
        Gate::authorize('view', $submission);

        $history = $submission->gradeHistory
            ->sortByDesc('changed_at')
            ->values()
            ->map(fn (TaskSubmissionGradeHistory $entry): array => [
                'id' => $entry->id,
                'teacher' => $entry->teacher->name,
                'score' => $entry->score,
                'feedback' => $entry->feedback,
                'grading_status' => $entry->grading_status,
                'publication_status' => $entry->publication_status,
                'changed_at' => $entry->changed_at->format('d M Y H:i'),
            ]);
        $versions = TaskSubmission::query()
            ->where('task_id', $task->id)
            ->where('student_id', $submission->student_id)
            ->orderByDesc('version')
            ->get(['id', 'version', 'current_marker'])
            ->map(fn (TaskSubmission $version): array => [
                'version' => $version->version,
                'is_current' => $version->current_marker === true,
                'url' => route('teacher.assignments.submissions.show', [$task, $version]),
            ]);

        return Inertia::render('teacher/task-submission-detail', [
            'task' => $this->taskData($task),
            'submission' => [
                'id' => $submission->id,
                'version' => $submission->version,
                'answer_text' => $submission->answer_text,
                'attachments' => $this->attachmentUrls(
                    $submission->attachment_paths ?? [],
                    fn (int $index): string => route('teacher.assignments.submissions.files.show', [$task, $submission, $index]),
                ),
                'submitted_at' => $submission->submitted_at->format('d M Y H:i'),
                'is_late' => $submission->is_late,
                'grading_status' => $submission->grading_status,
                'publication_status' => $submission->publication_status,
                'score' => $submission->score,
                'feedback' => $submission->feedback,
                'student' => [
                    'id' => $submission->student_id,
                    'name' => $submission->student->name,
                ],
                'versions' => $versions,
                'history' => $history,
            ],
        ]);
    }

    public function grade(GradeTaskSubmissionRequest $request, int $task, int $submission): RedirectResponse
    {
        $task = Task::query()->findOrFail($task);
        Gate::authorize('view', $task);
        $submission = TaskSubmission::query()
            ->where('task_id', $task->id)
            ->findOrFail($submission);
        Gate::authorize('grade', $submission);
        $data = $request->validated();

        DB::transaction(function () use ($request, $submission, $data): void {
            $lockedSubmission = TaskSubmission::query()->lockForUpdate()->findOrFail($submission->id);
            $now = now();
            $publicationStatus = $data['publication_status'];

            $attributes = [
                'score' => $data['score'],
                'feedback' => $data['feedback'] ?? null,
                'grading_status' => TaskSubmission::GRADING_GRADED,
                'publication_status' => $publicationStatus,
                'graded_by' => $request->user()->id,
                'graded_at' => $now,
                'published_at' => $publicationStatus === TaskSubmission::PUBLICATION_PUBLISHED ? $now : null,
            ];

            $lockedSubmission->update($attributes);
            $lockedSubmission->gradeHistory()->create([
                'teacher_id' => $request->user()->id,
                'score' => $data['score'],
                'feedback' => $data['feedback'] ?? null,
                'grading_status' => TaskSubmission::GRADING_GRADED,
                'publication_status' => $publicationStatus,
                'changed_at' => $now,
            ]);
        });

        return to_route('teacher.assignments.submissions.show', [$task, $submission])
            ->with('success', 'Hasil penilaian berhasil disimpan.');
    }

    public function taskAttachment(int $task, int $attachment): StreamedResponse
    {
        $task = Task::query()->findOrFail($task);
        Gate::authorize('view', $task);
        $path = $task->attachment_paths[$attachment] ?? null;
        abort_unless(is_string($path) && Storage::disk('local')->exists($path), 404);

        return response()->streamDownload(function () use ($path): void {
            $stream = Storage::disk('local')->readStream($path);
            abort_unless(is_resource($stream), 404);
            fpassthru($stream);
            fclose($stream);
        }, basename($path));
    }

    public function submissionAttachment(int $task, int $submission, int $attachment): StreamedResponse
    {
        $task = Task::query()->findOrFail($task);
        Gate::authorize('view', $task);
        $submission = TaskSubmission::query()->where('task_id', $task->id)->findOrFail($submission);
        Gate::authorize('view', $submission);
        $path = $submission->attachment_paths[$attachment] ?? null;
        abort_unless(is_string($path) && Storage::disk('local')->exists($path), 404);

        return response()->streamDownload(function () use ($path): void {
            $stream = Storage::disk('local')->readStream($path);
            abort_unless(is_resource($stream), 404);
            fpassthru($stream);
            fclose($stream);
        }, basename($path));
    }

    /** @return list<array{id: int, label: string}> */
    private function assignmentOptions(int $teacherId): array
    {
        $options = TeacherAssignment::query()
            ->with(['course:id,name', 'schoolClass:id,name,academic_year_id', 'schoolClass.academicYear:id,name'])
            ->where('teacher_id', $teacherId)
            ->orderByDesc('id')
            ->get()
            ->map(fn (TeacherAssignment $assignment): array => [
                'id' => $assignment->id,
                'label' => "{$assignment->schoolClass->name} · {$assignment->course->name} · {$assignment->schoolClass->academicYear->name}",
            ])
            ->all();

        return array_values($options);
    }

    /** @return array<string, mixed> */
    private function taskData(Task $task): array
    {
        return [
            'id' => $task->id,
            'title' => $task->title,
            'instructions' => $task->instructions,
            'due_at' => $task->due_at->format('Y-m-d\TH:i'),
            'due_at_label' => $task->due_at->format('d M Y H:i'),
            'attachments' => $this->attachmentUrls(
                $task->attachment_paths ?? [],
                fn (int $index): string => route('teacher.assignments.attachments.show', [$task, $index]),
            ),
            'submission_mode' => $task->submission_mode,
            'status' => $task->status,
            'created_at' => $task->created_at->format('d M Y H:i'),
            'submissions_count' => $task->submissions_count ?? 0,
            'assignment' => [
                'id' => $task->teacher_assignment_id,
                'class_name' => $task->assignment->schoolClass->name,
                'course_name' => $task->assignment->course->name,
                'academic_year' => $task->assignment->schoolClass->academicYear->name,
            ],
        ];
    }

    /** @param list<string> $paths
     * @param  callable(int): string  $url
     * @return list<array{label: string, url: string}>
     */
    private function attachmentUrls(array $paths, callable $url): array
    {
        return array_map(fn (string $path, int $index): array => [
            'label' => 'Lampiran '.($index + 1),
            'url' => $url($index),
        ], $paths, array_keys($paths));
    }

    /**
     * @param  list<string>  $paths
     * @return list<string>
     */
    private function pathsAtIndexes(array $paths, mixed $indexes): array
    {
        if (! is_array($indexes)) {
            return [];
        }

        $selectedPaths = [];

        foreach ($indexes as $index) {
            if (! is_numeric($index)) {
                continue;
            }

            $path = $paths[(int) $index] ?? null;

            if (is_string($path)) {
                $selectedPaths[] = $path;
            }
        }

        return $selectedPaths;
    }

    /** @return list<string> */
    private function storeAttachments(Request $request, int $assignmentId): array
    {
        $files = $request->file('attachments', []);
        $files = is_array($files) ? $files : [$files];
        $paths = [];

        foreach ($files as $file) {
            $path = $file->storeAs(
                'tasks/'.$assignmentId,
                Str::uuid().'.'.$file->extension(),
                'local',
            );

            if (! is_string($path)) {
                $this->deleteFiles($paths);

                throw new RuntimeException('Lampiran tugas tidak dapat disimpan.');
            }

            $paths[] = $path;
        }

        return $paths;
    }

    /** @param list<string> $paths */
    private function deleteFiles(array $paths): void
    {
        if ($paths !== []) {
            Storage::disk('local')->delete($paths);
        }
    }
}
