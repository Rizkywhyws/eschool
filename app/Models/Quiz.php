<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * @property int $id
 * @property int $teacher_assignment_id
 * @property string $title
 * @property string|null $description
 * @property string|null $instructions
 * @property Carbon $opens_at
 * @property Carbon $closes_at
 * @property int $duration_minutes
 * @property string $multi_select_scoring
 * @property bool $show_answer_key
 * @property string $status
 * @property Carbon|null $published_at
 */
#[Fillable([
    'teacher_assignment_id',
    'title',
    'description',
    'instructions',
    'opens_at',
    'closes_at',
    'duration_minutes',
    'multi_select_scoring',
    'show_answer_key',
    'status',
    'published_at',
])]
class Quiz extends Model
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const SCORING_EXACT = 'exact';

    public const SCORING_PARTIAL = 'partial';

    protected $attributes = [
        'status' => self::STATUS_DRAFT,
        'multi_select_scoring' => self::SCORING_EXACT,
        'show_answer_key' => false,
    ];

    protected function casts(): array
    {
        return [
            'opens_at' => 'datetime',
            'closes_at' => 'datetime',
            'published_at' => 'datetime',
            'duration_minutes' => 'integer',
            'show_answer_key' => 'boolean',
        ];
    }

    /** @return BelongsTo<TeacherAssignment, $this> */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(TeacherAssignment::class, 'teacher_assignment_id');
    }

    /** @return HasMany<QuizQuestion, $this> */
    public function questions(): HasMany
    {
        return $this->hasMany(QuizQuestion::class)->orderBy('position');
    }

    /** @return HasMany<QuizAttempt, $this> */
    public function attempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function isOwnedBy(User $teacher): bool
    {
        return $this->assignment()->where('teacher_id', $teacher->id)->exists();
    }

    public function isAvailableTo(User $student): bool
    {
        if ($this->status !== self::STATUS_PUBLISHED) {
            return false;
        }

        $assignment = $this->assignment()->with('schoolClass')->firstOrFail();

        return DB::table('class_members')
            ->where('student_id', $student->id)
            ->where('school_class_id', $assignment->school_class_id)
            ->where('academic_year_id', $assignment->schoolClass->academic_year_id)
            ->where('status', 'active')
            ->where('active_marker', true)
            ->exists();
    }

    public function answerKeyIsReleasable(): bool
    {
        return $this->show_answer_key
            && now()->greaterThan($this->closes_at->addSeconds(QuizAttempt::GRACE_SECONDS));
    }
}
