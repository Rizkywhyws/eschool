<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $task_id
 * @property int $student_id
 * @property int $version
 * @property bool|null $current_marker
 * @property string|null $answer_text
 * @property list<string>|null $attachment_paths
 * @property Carbon $submitted_at
 * @property bool $is_late
 * @property string $grading_status
 * @property string|null $score
 * @property string|null $feedback
 * @property string $publication_status
 * @property Carbon|null $graded_at
 * @property Carbon|null $published_at
 */
#[Fillable([
    'task_id',
    'student_id',
    'version',
    'current_marker',
    'answer_text',
    'attachment_paths',
    'submitted_at',
    'is_late',
    'grading_status',
    'score',
    'feedback',
    'publication_status',
    'graded_by',
    'graded_at',
    'published_at',
])]
class TaskSubmission extends Model
{
    public const GRADING_UNGRADED = 'ungraded';

    public const GRADING_GRADED = 'graded';

    public const PUBLICATION_DRAFT = 'draft';

    public const PUBLICATION_PUBLISHED = 'published';

    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'current_marker' => 'boolean',
            'attachment_paths' => 'array',
            'submitted_at' => 'datetime',
            'is_late' => 'boolean',
            'score' => 'decimal:2',
            'graded_at' => 'datetime',
            'published_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Task, $this> */
    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    /** @return BelongsTo<User, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** @return BelongsTo<User, $this> */
    public function grader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'graded_by');
    }

    /** @return HasMany<TaskSubmissionGradeHistory, $this> */
    public function gradeHistory(): HasMany
    {
        return $this->hasMany(TaskSubmissionGradeHistory::class);
    }
}
