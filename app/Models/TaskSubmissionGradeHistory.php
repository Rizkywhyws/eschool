<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $task_submission_id
 * @property int $teacher_id
 * @property string|null $score
 * @property string|null $feedback
 * @property string $grading_status
 * @property string $publication_status
 * @property Carbon $changed_at
 */
#[Fillable([
    'task_submission_id',
    'teacher_id',
    'score',
    'feedback',
    'grading_status',
    'publication_status',
    'changed_at',
])]
class TaskSubmissionGradeHistory extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'score' => 'decimal:2',
            'changed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<TaskSubmission, $this> */
    public function submission(): BelongsTo
    {
        return $this->belongsTo(TaskSubmission::class, 'task_submission_id');
    }

    /** @return BelongsTo<User, $this> */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
