<?php

namespace App\Http\Requests\Admin;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use Closure;
use Illuminate\Database\Query\Builder;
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
        $yearId = filter_var($this->input('academic_year_id'), FILTER_VALIDATE_INT) ?: 0;
        $nameUnique = Rule::unique('school_classes', 'name')
            ->where(fn (Builder $query) => $query->where('academic_year_id', $yearId));
        $teacherUnique = Rule::unique('school_classes', 'homeroom_teacher_id')
            ->where(fn (Builder $query) => $query->where('academic_year_id', $yearId));
        if ($class instanceof SchoolClass) {
            $nameUnique->ignore($class->id);
            $teacherUnique->ignore($class->id);
        }

        return [
            'name' => ['required', 'string', 'max:50', $nameUnique],
            'level' => ['required', Rule::in(SchoolClass::LEVELS)],
            'academic_year_id' => [
                'bail',
                'required',
                'integer',
                Rule::exists('academic_years', 'id')->where(function (Builder $query) use ($class): void {
                    $query->whereIn('status', [
                        AcademicYear::STATUS_UPCOMING,
                        AcademicYear::STATUS_ACTIVE,
                    ]);
                    if ($class instanceof SchoolClass) {
                        $query->orWhere('id', $class->academic_year_id);
                    }
                }),
                function (string $attribute, mixed $value, Closure $fail) use ($class): void {
                    if (! $class instanceof SchoolClass || (int) $value === $class->academic_year_id) {
                        return;
                    }
                    $hasHistory = DB::table('class_members')
                        ->where('school_class_id', $class->id)
                        ->exists()
                        || DB::table('teacher_assignments')
                            ->where('school_class_id', $class->id)
                            ->exists()
                        || DB::table('promotion_batches')
                            ->where('source_class_id', $class->id)
                            ->exists()
                        || DB::table('promotion_records')
                            ->where('target_class_id', $class->id)
                            ->exists();
                    if ($hasHistory) {
                        $fail('Tahun Ajaran tidak bisa diubah karena kelas sudah memiliki riwayat akademik.');
                    }
                },
            ],
            'homeroom_teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')
                    ->where('role', 'guru')
                    ->where('is_active', true),
                $teacherUnique,
            ],
        ];
    }
}
