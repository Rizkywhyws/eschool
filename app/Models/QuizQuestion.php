<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $quiz_id
 * @property string $type
 * @property string $prompt
 * @property string $points
 * @property int $position
 */
#[Fillable(['quiz_id', 'type', 'prompt', 'points', 'position'])]
class QuizQuestion extends Model
{
    public const TYPE_SINGLE = 'single_choice';

    public const TYPE_MULTIPLE = 'multiple_choice';

    public const TYPE_ESSAY = 'essay';

    public const TYPES = [self::TYPE_SINGLE, self::TYPE_MULTIPLE, self::TYPE_ESSAY];

    protected function casts(): array
    {
        return [
            'points' => 'decimal:2',
            'position' => 'integer',
        ];
    }

    /** @return BelongsTo<Quiz, $this> */
    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }

    /** @return HasMany<QuizOption, $this> */
    public function options(): HasMany
    {
        return $this->hasMany(QuizOption::class)->orderBy('position');
    }

    public function isEssay(): bool
    {
        return $this->type === self::TYPE_ESSAY;
    }
}
