<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['quiz_answer_id', 'teacher_id', 'score', 'feedback', 'changed_at'])]
class QuizGradeHistory extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'score' => 'decimal:2',
            'changed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<QuizAnswer, $this> */
    public function answer(): BelongsTo
    {
        return $this->belongsTo(QuizAnswer::class, 'quiz_answer_id');
    }

    /** @return BelongsTo<User, $this> */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}
