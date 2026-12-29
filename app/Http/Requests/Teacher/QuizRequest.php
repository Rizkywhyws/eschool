<?php

namespace App\Http\Requests\Teacher;

use App\Models\Quiz;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        $quiz = $this->route('quiz');

        return $quiz instanceof Quiz
            ? $this->user()->can('update', $quiz)
            : $this->user()->can('create', Quiz::class);
    }

    protected function prepareForValidation(): void
    {
        foreach (['opens_at', 'closes_at'] as $field) {
            $value = $this->input($field);

            if (! is_string($value) || $value === '') {
                continue;
            }

            try {
                $this->merge([$field => Carbon::parse($value)->utc()->format('Y-m-d H:i:s')]);
            } catch (\Exception) {
            }
        }
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'teacher_assignment_id' => [
                'required',
                'integer',
                Rule::exists('teacher_assignments', 'id')->where('teacher_id', $this->user()->id),
            ],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'instructions' => ['nullable', 'string', 'max:10000'],
            'opens_at' => ['required', 'date'],
            'closes_at' => ['required', 'date', 'after:opens_at'],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:600'],
            'multi_select_scoring' => ['required', Rule::in([Quiz::SCORING_EXACT, Quiz::SCORING_PARTIAL])],
            'show_answer_key' => ['required', 'boolean'],
        ];
    }
}
