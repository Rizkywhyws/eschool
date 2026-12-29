<?php

namespace App\Actions\Quizzes;

use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class GradeEssayAnswer
{
    public function handle(QuizAnswer $answer, User $teacher, float $score, ?string $feedback): QuizAnswer
    {
        Gate::forUser($teacher)->authorize('grade', $answer->attempt);

        return DB::transaction(function () use ($answer, $teacher, $score, $feedback): QuizAnswer {
            $attempt = QuizAttempt::query()->lockForUpdate()->findOrFail($answer->quiz_attempt_id);

            if ($attempt->isInProgress()) {
                throw ValidationException::withMessages([
                    'score' => 'Jawaban belum dikumpulkan sehingga belum dapat dinilai.',
                ]);
            }

            $locked = QuizAnswer::query()->with('question')->lockForUpdate()->findOrFail($answer->id);

            if (! $locked->question->isEssay()) {
                throw ValidationException::withMessages([
                    'score' => 'Soal objektif dinilai otomatis oleh sistem.',
                ]);
            }

            if ($score < 0 || $score > (float) $locked->question->points) {
                throw ValidationException::withMessages([
                    'score' => "Nilai harus antara 0 dan {$locked->question->points}.",
                ]);
            }

            $now = now();

            $locked->update([
                'score' => $score,
                'feedback' => $feedback,
                'grading_method' => QuizAnswer::GRADED_MANUALLY,
                'graded_by' => $teacher->id,
                'graded_at' => $now,
            ]);

            $locked->gradeHistory()->create([
                'teacher_id' => $teacher->id,
                'score' => $score,
                'feedback' => $feedback,
                'changed_at' => $now,
            ]);

            $attempt->recalculateScores();

            return $locked;
        });
    }
}
