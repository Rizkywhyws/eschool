<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $quiz_attempt_id
 * @property int $quiz_question_id
 * @property list<int>|null $selected_option_ids
 * @property string|null $answer_text
 * @property string|null $score
 * @property string|null $grading_method
 * @property string|null $feedback
 * @property int|null $graded_by
 * @property Carbon|null $graded_at
 */
#[Fillable([
    'quiz_attempt_id',
    'quiz_question_id',
    'selected_option_ids',
    'answer_text',
    'score',
    'grading_method',
    'feedback',
    'graded_by',
    'graded_at',
])]
class QuizAnswer extends Model
{
    public const GRADED_AUTOMATICALLY = 'auto';

    public const GRADED_MANUALLY = 'manual';

    protected function casts(): array
    {
        return [
            'selected_option_ids' => 'array',
            'score' => 'decimal:2',
            'graded_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<QuizAttempt, $this> */
    public function attempt(): BelongsTo
    {
        return $this->belongsTo(QuizAttempt::class, 'quiz_attempt_id');
    }

    /** @return BelongsTo<QuizQuestion, $this> */
    public function question(): BelongsTo
    {
        return $this->belongsTo(QuizQuestion::class, 'quiz_question_id');
    }

    /** @return HasMany<QuizGradeHistory, $this> */
    public function gradeHistory(): HasMany
    {
        return $this->hasMany(QuizGradeHistory::class);
    }
}
