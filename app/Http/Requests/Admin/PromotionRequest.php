<?php

namespace App\Http\Requests\Admin;

use App\Models\SchoolClass;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class PromotionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('viewAny', SchoolClass::class);
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'source_year' => ['required', 'string', 'exists:academic_years,name'],
            'target_year' => ['required', 'string', 'exists:academic_years,name'],
            'source_class' => ['required', 'string'],
            'decisions' => ['required', 'array', 'min:1', 'max:100'],
            'decisions.*.student_id' => ['required', 'integer', 'distinct'],
            'decisions.*.action' => ['required', 'in:promote,repeat,transfer,graduate,exclude'],
            'decisions.*.target_class' => ['nullable', 'string', 'max:50'],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ((int) $this->input('target_year') !== (int) $this->input('source_year') + 1) {
                $validator->errors()->add('promotion', 'Tahun tujuan harus tepat setelah tahun asal.');
            }
        }];
    }
}
