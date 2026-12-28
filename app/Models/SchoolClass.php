<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

#[Fillable(['academic_year_id', 'name', 'level', 'homeroom_teacher_id'])]
class SchoolClass extends Model
{
    public const LEVELS = ['X', 'XI', 'XII'];

    /** @return BelongsTo<AcademicYear, $this> */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /** @return BelongsTo<User, $this> */
    public function homeroomTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'homeroom_teacher_id');
    }

    /** @return BelongsToMany<User, $this> */
    public function activeStudents(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'class_members', 'school_class_id', 'student_id')
            ->wherePivot('active_marker', true);
    }

    /**
     * @param  list<int>  $studentIds
     */
    public function enrollStudents(array $studentIds): void
    {
        $graduated = DB::table('promotion_records')
            ->whereIn('student_id', $studentIds)
            ->where('action', 'graduate')
            ->exists();

        if ($graduated) {
            throw ValidationException::withMessages([
                'student_ids' => 'Murid yang sudah lulus tidak bisa dimasukkan ke kelas.',
            ]);
        }
        $now = now();

        DB::table('class_members')->insert(
            array_map(fn (int $id): array => [
                'school_class_id' => $this->id,
                'academic_year_id' => $this->academic_year_id,
                'student_id' => $id,
                'started_at' => $now->toDateString(),
                'created_at' => $now,
                'updated_at' => $now,
            ], $studentIds),
        );
    }

    /** @return HasMany<TeacherAssignment, $this> */
    public function teacherAssignments(): HasMany
    {
        return $this->hasMany(TeacherAssignment::class, 'school_class_id');
    }
}
