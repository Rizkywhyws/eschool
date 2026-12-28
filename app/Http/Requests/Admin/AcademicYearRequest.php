<?php

namespace App\Http\Requests\Admin;

use App\Models\AcademicYear;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class AcademicYearRequest extends FormRequest
{
    public function authorize(): bool
    {
        $routeAcademicYear = $this->route('academicYear');
        $academicYear = $routeAcademicYear instanceof AcademicYear ? $routeAcademicYear : null;

        return $academicYear
            ? $this->user()->can('update', $academicYear)
            : $this->user()->can('create', AcademicYear::class);
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $routeAcademicYear = $this->route('academicYear');
        $academicYear = $routeAcademicYear instanceof AcademicYear ? $routeAcademicYear : null;

        return [
            'name' => ['required', 'string', 'regex:/^\d{4}\/\d{4}$/', Rule::unique('academic_years', 'name')->ignore($academicYear?->id)],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'status' => ['required', Rule::in(AcademicYear::STATUSES)],
        ];
    }

    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $name = $this->input('name');
                if (! is_string($name) || ! preg_match('/^(\d{4})\/(\d{4})$/', $name, $matches)) {
                    return;
                }
                if ((int) $matches[2] !== (int) $matches[1] + 1) {
                    $validator->errors()->add('name', 'Tahun Ajaran harus berurutan, misalnya 2026/2027.');
                }
            },
        ];
    }
}
