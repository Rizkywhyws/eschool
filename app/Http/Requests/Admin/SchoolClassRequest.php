<?php

namespace App\Http\Requests\Admin;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SchoolClassRequest extends FormRequest
{
    public function authorize(): bool
    {
        $class = $this->route('schoolClass');

        return $class
            ? $this->user()->can('update', $class)
            : $this->user()->can('create', SchoolClass::class);
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $class = $this->route('schoolClass');
        $yearId = AcademicYear::where('name', $this->input('academic_year'))->value('id') ?? 0;

        return [
            'name' => [
                'required',
                'string',
                'max:50',
                Rule::unique('school_classes', 'name')->where('academic_year_id', $yearId)->ignore($class),
            ],
            'level' => ['required', Rule::in(SchoolClass::LEVELS)],
            'academic_year' => [
                'bail',
                'required',
                'string',
                'regex:/^\d{4}\/\d{4}$/',
                function (string $attribute, string $value, Closure $fail) use ($class, $yearId) {
                    [$start, $end] = array_map('intval', explode('/', $value));

                    if ($end !== $start + 1) {
                        $fail('Tahun ajaran harus berurutan, misalnya 2026/2027.');
                    }

                    if (
                        $class instanceof SchoolClass
                        && $class->academic_year_id !== $yearId
                        && DB::table('class_members')
                            ->where('school_class_id', $class->getKey())
                            ->exists()
                    ) {
                        $fail('Tahun ajaran tidak bisa diubah karena kelas sudah punya anggota.');
                    }
                },
            ],
            'homeroom_teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', 'guru')->where('is_active', true),
                Rule::unique('school_classes', 'homeroom_teacher_id')->where('academic_year_id', $yearId)->ignore($class),
            ],
        ];
    }
}
