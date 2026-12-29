<?php

namespace App\Http\Requests\Teacher;

use App\Enums\UserRole;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class TaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $routeTask = $this->route('task');

        if ($user?->role !== UserRole::Guru) {
            return false;
        }

        if ($routeTask instanceof Task) {
            return $user->can('update', $routeTask);
        }

        if (is_numeric($routeTask)) {
            $task = Task::query()->find($routeTask);

            return $task !== null && $user->can('update', $task);
        }

        return $user->can('create', Task::class);
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'teacher_assignment_id' => [
                'required',
                'integer',
                Rule::exists('teacher_assignments', 'id')
                    ->where('teacher_id', $this->user()?->id),
            ],
            'title' => ['required', 'string', 'max:150'],
            'instructions' => ['required', 'string', 'max:20000'],
            'due_at' => ['required', 'date'],
            'attachments' => ['sometimes', 'array', 'max:3'],
            'attachments.*' => [
                'file',
                'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,jpg,jpeg,png',
                'max:10240',
            ],
            'remove_attachments' => ['sometimes', 'array', 'max:3'],
            'remove_attachments.*' => ['integer', 'min:0'],
            'submission_mode' => ['required', Rule::in([
                Task::SUBMISSION_TEXT,
                Task::SUBMISSION_FILE,
                Task::SUBMISSION_BOTH,
            ])],
            'status' => ['required', Rule::in([
                Task::STATUS_DRAFT,
                Task::STATUS_PUBLISHED,
            ])],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $taskId = $this->route('task');
            $task = $taskId instanceof Task
                ? $taskId
                : (is_numeric($taskId) ? Task::query()->find($taskId) : null);
            $existingAttachments = $task->attachment_paths ?? [];
            $removeAttachments = $this->input('remove_attachments', []);

            if (! is_array($removeAttachments)) {
                return;
            }

            foreach ($removeAttachments as $index) {
                if (! array_key_exists((int) $index, $existingAttachments)) {
                    $validator->errors()->add('remove_attachments', 'Lampiran yang dipilih tidak valid.');

                    return;
                }
            }

            $remainingCount = count($existingAttachments)
                - count(array_unique(array_map('intval', $removeAttachments)));
            $newAttachments = $this->file('attachments', []);
            $newAttachmentCount = is_array($newAttachments)
                ? count($newAttachments)
                : 1;

            if ($remainingCount + $newAttachmentCount > 3) {
                $validator->errors()->add('attachments', 'Maksimal tiga lampiran dapat disimpan pada satu tugas.');
            }
        }];
    }
}
