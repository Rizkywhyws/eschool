<?php

namespace App\Http\Requests\Teacher;

use App\Enums\UserRole;
use App\Models\TaskSubmission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class GradeTaskSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === UserRole::Guru;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'score' => ['required', 'numeric', 'decimal:0,2', 'between:0,100'],
            'feedback' => ['nullable', 'string', 'max:10000'],
            'publication_status' => ['required', Rule::in([
                TaskSubmission::PUBLICATION_DRAFT,
                TaskSubmission::PUBLICATION_PUBLISHED,
            ])],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if (
                $this->input('publication_status') === TaskSubmission::PUBLICATION_PUBLISHED
                && ! filled($this->input('score'))
            ) {
                $validator->errors()->add('score', 'Nilai wajib diisi sebelum dipublikasikan.');
            }
        }];
    }
}
