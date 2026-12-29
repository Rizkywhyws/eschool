<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;

class ReorderQuizQuestionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('quiz'));
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'question_ids' => ['required', 'array', 'max:100'],
            'question_ids.*' => ['required', 'integer', 'distinct'],
        ];
    }
}
