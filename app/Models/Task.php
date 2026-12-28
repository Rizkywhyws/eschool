<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $teacher_assignment_id
 * @property string $title
 * @property string $instructions
 * @property Carbon $due_at
 * @property list<string>|null $attachment_paths
 * @property string $submission_mode
 * @property string $status
 * @property int|null $submissions_count
 */
#[Fillable([
    'teacher_assignment_id',
    'title',
    'instructions',
    'due_at',
    'attachment_paths',
    'submission_mode',
    'status',
])]
class Task extends Model
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const SUBMISSION_TEXT = 'text';

    public const SUBMISSION_FILE = 'file';

    public const SUBMISSION_BOTH = 'both';

    protected function casts(): array
    {
        return [
            'due_at' => 'datetime',
            'attachment_paths' => 'array',
        ];
    }

    /** @return BelongsTo<TeacherAssignment, $this> */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(TeacherAssignment::class, 'teacher_assignment_id');
    }

    /** @return HasMany<TaskSubmission, $this> */
    public function submissions(): HasMany
    {
        return $this->hasMany(TaskSubmission::class);
    }
}
