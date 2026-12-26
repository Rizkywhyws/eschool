<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

#[Fillable(['academic_year_id', 'name', 'level', 'homeroom_teacher_id'])]
class SchoolClass extends Model
{
    public const LEVELS = ['X', 'XI', 'XII'];

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function homeroomTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'homeroom_teacher_id');
    }

    public function activeStudents(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'class_members', 'school_class_id', 'student_id')
            ->wherePivot('active_marker', true);
    }

    public function enrollStudents(array $studentIds): void
    {
        $now = now();

        DB::table('class_members')->insert(array_map(fn ($id) => [
            'school_class_id' => $this->id,
            'academic_year_id' => $this->academic_year_id,
            'student_id' => $id,
            'started_at' => $now->toDateString(),
            'created_at' => $now,
            'updated_at' => $now,
        ], array_values($studentIds)));
    }

    public function teacherAssignments(): HasMany
    {
        return $this->hasMany(TeacherAssignment::class, 'school_class_id');
    }
}
