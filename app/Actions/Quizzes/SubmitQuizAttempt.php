<?php

namespace App\Actions\Quizzes;

use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class SubmitQuizAttempt
{
    public function __construct(
        private readonly SaveQuizAnswers $saveAnswers,
        private readonly FinalizeQuizAttempt $finalize,
    ) {}

    /**
     * Aman dipanggil dua kali: attempt yang sudah dikumpulkan tidak diubah.
     *
     * @param  list<array{question_id: int|string, selected_option_ids?: list<int|string>|null, answer_text?: string|null}>  $answers
     */
    public function handle(QuizAttempt $attempt, User $student, array $answers = []): QuizAttempt
    {
        Gate::forUser($student)->authorize('work', $attempt);

        return DB::transaction(function () use ($attempt, $answers): QuizAttempt {
            $locked = QuizAttempt::query()->lockForUpdate()->findOrFail($attempt->id);

            if (! $locked->isInProgress()) {
                return $locked;
            }

            if ($locked->isPastDeadline()) {
                $this->finalize->handle($locked, QuizAttempt::SUBMITTED_BY_TIMEOUT);

                return $locked;
            }

            $this->saveAnswers->write($locked, $answers);
            $this->finalize->handle(
                $locked,
                now()->greaterThanOrEqualTo($locked->expires_at)
                    ? QuizAttempt::SUBMITTED_BY_TIMEOUT
                    : QuizAttempt::SUBMITTED_MANUALLY,
            );

            return $locked;
        });
    }
}
