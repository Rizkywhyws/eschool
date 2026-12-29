<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $quiz_id
 * @property int $student_id
 * @property Carbon $started_at
 * @property Carbon $expires_at
 * @property Carbon|null $submitted_at
 * @property string $status
 * @property string|null $submission_type
 * @property string $grading_status
 * @property string $auto_score
 * @property string $manual_score
 * @property string|null $final_score
 * @property string $max_score
 * @property Carbon|null $published_at
 * @property int|null $published_by
 */
#[Fillable([
    'quiz_id',
    'student_id',
    'started_at',
    'expires_at',
    'submitted_at',
    'status',
    'submission_type',
    'grading_status',
    'auto_score',
    'manual_score',
    'final_score',
    'max_score',
    'published_at',
    'published_by',
])]
class QuizAttempt extends Model
{
    public const STATUS_IN_PROGRESS = 'in_progress';

    public const STATUS_SUBMITTED = 'submitted';

    public const GRADING_PENDING = 'pending';

    public const GRADING_GRADED = 'graded';

    public const SUBMITTED_MANUALLY = 'manual';

    public const SUBMITTED_BY_TIMEOUT = 'timeout';

    public const GRACE_SECONDS = 10;

    protected $attributes = [
        'status' => self::STATUS_IN_PROGRESS,
        'grading_status' => self::GRADING_PENDING,
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'expires_at' => 'datetime',
            'submitted_at' => 'datetime',
            'published_at' => 'datetime',
            'auto_score' => 'decimal:2',
            'manual_score' => 'decimal:2',
            'final_score' => 'decimal:2',
            'max_score' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<Quiz, $this> */
    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }

    /** @return BelongsTo<User, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** @return HasMany<QuizAnswer, $this> */
    public function answers(): HasMany
    {
        return $this->hasMany(QuizAnswer::class);
    }

    public function isInProgress(): bool
    {
        return $this->status === self::STATUS_IN_PROGRESS;
    }

    public function isPastDeadline(): bool
    {
        return now()->greaterThan($this->expires_at->addSeconds(self::GRACE_SECONDS));
    }

    public function recalculateScores(): void
    {
        [$essays, $objectives] = $this->answers()
            ->with('question')
            ->get()
            ->partition(fn (QuizAnswer $answer): bool => $answer->question->isEssay());

        $autoScore = round((float) $objectives->sum(fn (QuizAnswer $answer): float => (float) $answer->score), 2);
        $manualScore = round((float) $essays->sum(fn (QuizAnswer $answer): float => (float) $answer->score), 2);
        $isPending = $essays->contains(fn (QuizAnswer $answer): bool => $answer->score === null);

        $this->update([
            'auto_score' => $autoScore,
            'manual_score' => $manualScore,
            'final_score' => $isPending ? null : round($autoScore + $manualScore, 2),
            'grading_status' => $isPending ? self::GRADING_PENDING : self::GRADING_GRADED,
        ]);
    }
}
