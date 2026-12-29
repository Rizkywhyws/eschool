<?php

namespace App\Actions\Quizzes;

use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class StartQuizAttempt
{
    public function handle(Quiz $quiz, User $student): QuizAttempt
    {
        return DB::transaction(function () use ($quiz, $student): QuizAttempt {
            $lockedQuiz = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);
            Gate::forUser($student)->authorize('attempt', $lockedQuiz);

            $existing = $lockedQuiz->attempts()->where('student_id', $student->id)->first();

            if ($existing !== null) {
                return $existing;
            }

            $now = now();

            if ($now->lessThan($lockedQuiz->opens_at)) {
                throw ValidationException::withMessages(['quiz' => 'Kuis belum dibuka.']);
            }

            if ($now->greaterThanOrEqualTo($lockedQuiz->closes_at)) {
                throw ValidationException::withMessages(['quiz' => 'Kuis sudah ditutup.']);
            }

            $questions = $lockedQuiz->questions()->get();

            if ($questions->isEmpty()) {
                throw ValidationException::withMessages(['quiz' => 'Kuis belum memiliki pertanyaan.']);
            }

            $durationEnd = $now->copy()->addMinutes($lockedQuiz->duration_minutes);

            $attempt = $lockedQuiz->attempts()->create([
                'student_id' => $student->id,
                'started_at' => $now,
                'expires_at' => $durationEnd->lessThan($lockedQuiz->closes_at)
                    ? $durationEnd
                    : $lockedQuiz->closes_at,
                'max_score' => $questions->sum(fn (QuizQuestion $question): float => (float) $question->points),
            ]);

            $attempt->answers()->createMany(
                $questions->map(fn (QuizQuestion $question): array => [
                    'quiz_question_id' => $question->id,
                ])->all(),
            );

            return $attempt;
        });
    }
}
