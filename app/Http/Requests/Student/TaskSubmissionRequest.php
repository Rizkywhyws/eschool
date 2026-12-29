<?php

namespace App\Http\Requests\Student;

use App\Enums\UserRole;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;

class TaskSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $routeTask = $this->route('task');

        if ($user?->role !== UserRole::Murid) {
            return false;
        }

        $task = $routeTask instanceof Task
            ? $routeTask
            : (is_numeric($routeTask) ? Task::query()->with('assignment.schoolClass')->find($routeTask) : null);

        return $task !== null && $user->can('submit', $task);
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        $taskId = $this->route('task');
        $task = $taskId instanceof Task
            ? $taskId
            : (is_numeric($taskId) ? Task::query()->find($taskId) : null);
        $mode = $task?->submission_mode;

        return [
            'answer_text' => match ($mode) {
                Task::SUBMISSION_TEXT, Task::SUBMISSION_BOTH => ['required', 'string', 'max:20000'],
                default => ['prohibited'],
            },
            'attachments' => match ($mode) {
                Task::SUBMISSION_FILE, Task::SUBMISSION_BOTH => ['required', 'array', 'min:1', 'max:5'],
                default => ['prohibited'],
            },
            'attachments.*' => [
                'file',
                'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,jpg,jpeg,png',
                'max:10240',
            ],
        ];
    }
}
