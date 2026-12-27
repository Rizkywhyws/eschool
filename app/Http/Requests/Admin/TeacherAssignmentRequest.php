<?php

namespace App\Http\Requests\Admin;

use App\Models\TeacherAssignment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TeacherAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $assignment = $this->route('assignment');

        return $assignment
            ? $this->user()->can('update', $assignment)
            : $this->user()->can('create', TeacherAssignment::class);
    }

    /**
     * @return array<string, array<ValidationRule|string>|string>
     */
    public function rules(): array
    {
        return [
            'teacher_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where('role', 'guru')->where('is_active', true),
            ],
            'academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'class_id' => [
                'required',
                'integer',
                Rule::exists('school_classes', 'id')->where('academic_year_id', $this->integer('academic_year_id')),
            ],
            'course_id' => [
                'required',
                'integer',
                'exists:courses,id',
                Rule::unique('teacher_assignments')
                    ->where('school_class_id', $this->integer('class_id'))
                    ->ignore($this->route('assignment')),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'class_id.exists' => 'Kelas ini tidak ada di tahun ajaran yang dipilih.',
            'course_id.unique' => 'Mata pelajaran ini sudah punya guru di kelas tersebut.',
        ];
    }

    /**
     * @return array{
     *     teacher_id: int,
     *     course_id: int,
     *     school_class_id: int
     * }
     */
    public function attributesForSave(): array
    {
        return [
            'teacher_id' => $this->integer('teacher_id'),
            'course_id' => $this->integer('course_id'),
            'school_class_id' => $this->integer('class_id'),
        ];
    }
}
