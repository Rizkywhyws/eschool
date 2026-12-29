<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Murid\TaskSubmissionRequest;
use App\Http\Requests\Student\TaskSubmissionRequest as StudentTaskSubmissionRequest;
use App\Http\Requests\Teacher\GradeTaskSubmissionRequest;
use App\Models\Task;
use App\Models\TaskSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class TaskSubmissionController extends Controller
{
    public function store(StudentTaskSubmissionRequest $request, int $task): JsonResponse
    {
        $task = Task::query()
            ->with('assignment.schoolClass')
            ->findOrFail($task);
        Gate::authorize('submit', $task);
        $data = $request->validated();
        $paths = $this->storeAttachments($request, $task->id);

        try {
            $submission = DB::transaction(function () use ($request, $task, $data, $paths): TaskSubmission {
                $lockedTask = Task::query()->lockForUpdate()->findOrFail($task->id);
                Gate::authorize('submit', $lockedTask);

                if ($lockedTask->submission_mode !== $task->submission_mode) {
                    throw ValidationException::withMessages([
                        'task' => 'Ketentuan pengumpulan berubah. Muat ulang tugas sebelum mengirim jawaban.',
                    ]);
                }

                $current = TaskSubmission::query()
                    ->where('task_id', $lockedTask->id)
                    ->where('student_id', $request->user()->id)
                    ->where('current_marker', true)
                    ->lockForUpdate()
                    ->first();

                if ($current !== null) {
                    Gate::authorize('replace', $current);
                }

                $submittedAt = now();
                $version = ($current === null ? 0 : $current->version) + 1;

                if ($current !== null) {
                    $current->update(['current_marker' => null]);
                }

                return TaskSubmission::create([
                    'task_id' => $lockedTask->id,
                    'student_id' => $request->user()->id,
                    'version' => $version,
                    'current_marker' => true,
                    'answer_text' => $data['answer_text'] ?? null,
                    'attachment_paths' => $paths,
                    'submitted_at' => $submittedAt,
                    'is_late' => $submittedAt->greaterThan($lockedTask->due_at),
                    'grading_status' => TaskSubmission::GRADING_UNGRADED,
                    'publication_status' => TaskSubmission::PUBLICATION_DRAFT,
                ]);
            });
        } catch (\Throwable $exception) {
            $this->deleteFiles($paths);

            throw $exception;
        }

        return response()->json([
            'id' => $submission->id,
            'version' => $submission->version,
            'submitted_at' => $submission->submitted_at->toIso8601String(),
            'is_late' => $submission->is_late,
            'grading_status' => $submission->grading_status,
        ], $submission->version === 1 ? 201 : 200);
    }

    /** @return list<string> */
    private function storeAttachments(StudentTaskSubmissionRequest $request, int $taskId): array
    {
        $files = $request->file('attachments', []);
        $files = is_array($files) ? $files : [$files];
        $paths = [];

        foreach ($files as $file) {
            $path = $file->storeAs(
                'task-submissions/' . $taskId . '/' . $request->user()->id,
                Str::uuid() . '.' . $file->extension(),
                'local',
            );

            if (! is_string($path)) {
                $this->deleteFiles($paths);

                throw new RuntimeException('File pengumpulan tidak dapat disimpan.');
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
