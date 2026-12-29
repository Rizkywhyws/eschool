<?php

namespace App\Actions\Quizzes;

use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class PublishQuizResults
{
    public function __construct(private readonly FinalizeQuizAttempt $finalize) {}

    /**
     * @param  list<int>|null  $attemptIds  null berarti semua yang siap dipublikasikan
     */
    public function handle(Quiz $quiz, User $teacher, ?array $attemptIds = null): int
    {
        Gate::forUser($teacher)->authorize('publishResults', $quiz);

        $quiz->attempts()
            ->where('status', QuizAttempt::STATUS_IN_PROGRESS)
            ->get()
            ->each(fn (QuizAttempt $attempt) => $this->finalize->expire($attempt));

        return $quiz->attempts()
            ->where('status', QuizAttempt::STATUS_SUBMITTED)
            ->where('grading_status', QuizAttempt::GRADING_GRADED)
            ->whereNull('published_at')
            ->when($attemptIds !== null, fn ($query) => $query->whereKey($attemptIds))
            ->update([
                'published_at' => now(),
                'published_by' => $teacher->id,
            ]);
    }
}
