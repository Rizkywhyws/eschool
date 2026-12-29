<?php

namespace App\Http\Requests\Teacher;

use App\Models\QuizQuestion;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class QuizQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('quiz'));
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        $isEssay = $this->input('type') === QuizQuestion::TYPE_ESSAY;

        return [
            'type' => ['required', Rule::in(QuizQuestion::TYPES)],
            'prompt' => ['required', 'string', 'max:5000'],
            'points' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:1000'],
            'options' => $isEssay ? ['prohibited'] : ['required', 'array', 'min:2', 'max:10'],
            'options.*.text' => ['required', 'string', 'max:1000'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty() || $this->input('type') === QuizQuestion::TYPE_ESSAY) {
                return;
            }

            $options = $this->input('options');

            if (! is_array($options)) {
                return;
            }

            $correct = collect($options)
                ->filter(
                    fn (mixed $option): bool => is_array($option)
                        && filter_var($option['is_correct'] ?? false, FILTER_VALIDATE_BOOLEAN),
                )
                ->count();

            if ($this->input('type') === QuizQuestion::TYPE_SINGLE && $correct !== 1) {
                $validator->errors()->add('options', 'Pilihan tunggal harus memiliki tepat satu jawaban benar.');
            }

            if ($this->input('type') === QuizQuestion::TYPE_MULTIPLE && $correct < 1) {
                $validator->errors()->add('options', 'Pilih minimal satu jawaban benar.');
            }
        }];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'prompt' => 'pertanyaan',
            'points' => 'poin',
            'options' => 'pilihan jawaban',
            'options.*.text' => 'teks pilihan',
        ];
    }
}
