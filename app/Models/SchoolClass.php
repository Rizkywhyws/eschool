<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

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
}