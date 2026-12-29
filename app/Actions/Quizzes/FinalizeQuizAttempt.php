<?php

namespace App\Actions\Quizzes;

use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Services\QuizScorer;
use Illuminate\Support\Facades\DB;

class FinalizeQuizAttempt
{
    public function handle(QuizAttempt $attempt, string $submissionType): void
    {
        if (! $attempt->isInProgress()) {
            return;
        }

        $scoring = $attempt->quiz->multi_select_scoring;
        $now = now();

        $attempt->answers()
            ->with('question.options')
            ->get()
            ->reject(fn (QuizAnswer $answer): bool => $answer->question->isEssay())
            ->each(function (QuizAnswer $answer) use ($scoring, $now): void {
                /** @var list<int> $correctIds */
                $correctIds = $answer->question->options
                    ->filter(fn (QuizOption $option): bool => $option->is_correct)
                    ->map(fn (QuizOption $option): int => $option->id)
                    ->values()
                    ->all();

                $answer->update([
                    'score' => QuizScorer::score(
                        $answer->question->type,
                        (float) $answer->question->points,
                        $correctIds,
                        $answer->selected_option_ids ?? [],
                        $scoring,
                    ),
                    'grading_method' => QuizAnswer::GRADED_AUTOMATICALLY,
                    'graded_at' => $now,
                ]);
            });

        $attempt->update([
            'status' => QuizAttempt::STATUS_SUBMITTED,
            'submission_type' => $submissionType,
            'submitted_at' => $submissionType === QuizAttempt::SUBMITTED_BY_TIMEOUT
                ? $attempt->expires_at
                : $now,
        ]);

        $attempt->recalculateScores();
    }

    public function expire(QuizAttempt $attempt): QuizAttempt
    {
        return DB::transaction(function () use ($attempt): QuizAttempt {
            $locked = QuizAttempt::query()->lockForUpdate()->findOrFail($attempt->id);

            if ($locked->isInProgress() && $locked->isPastDeadline()) {
                $this->handle($locked, QuizAttempt::SUBMITTED_BY_TIMEOUT);
            }

            return $locked;
        });
    }
}
