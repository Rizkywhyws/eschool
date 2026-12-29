<?php

namespace App\Actions\Quizzes;

use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ManageQuizQuestions
{
    private const MAX_QUESTIONS = 100;

    /** @param array<string, mixed> $data */
    public function save(Quiz $quiz, ?QuizQuestion $question, array $data): void
    {
        DB::transaction(function () use ($quiz, $question, $data): void {
            $locked = $this->lockDraft($quiz);
            $attributes = [
                'type' => $data['type'],
                'prompt' => $data['prompt'],
                'points' => $data['points'],
            ];

            if ($question === null) {
                if ($locked->questions()->count() >= self::MAX_QUESTIONS) {
                    throw ValidationException::withMessages([
                        'quiz' => 'Satu kuis maksimal berisi 100 pertanyaan.',
                    ]);
                }

                $question = $locked->questions()->create([
                    ...$attributes,
                    'position' => (int) $locked->questions()->reorder()->max('position') + 1,
                ]);
            } else {
                $question->update($attributes);
                $question->options()->delete();
            }

            foreach (array_values($data['options'] ?? []) as $index => $option) {
                $question->options()->create([
                    'text' => $option['text'],
                    'is_correct' => filter_var($option['is_correct'], FILTER_VALIDATE_BOOLEAN),
                    'position' => $index + 1,
                ]);
            }
        });
    }

    public function delete(Quiz $quiz, QuizQuestion $question): void
    {
        DB::transaction(function () use ($quiz, $question): void {
            $locked = $this->lockDraft($quiz);
            $question->options()->delete();
            $question->delete();

            $locked->questions()->get()->values()->each(
                fn (QuizQuestion $item, int $index) => $item->update(['position' => $index + 1]),
            );
        });
    }

    /** @param list<int|string> $questionIds */
    public function reorder(Quiz $quiz, array $questionIds): void
    {
        DB::transaction(function () use ($quiz, $questionIds): void {
            $questions = $this->lockDraft($quiz)->questions()->get()->keyBy('id');
            $requested = array_map('intval', $questionIds);

            if (count($requested) !== $questions->count() || array_diff($questions->keys()->all(), $requested) !== []) {
                throw ValidationException::withMessages([
                    'question_ids' => 'Urutan harus memuat semua pertanyaan pada kuis ini.',
                ]);
            }

            foreach ($requested as $index => $id) {
                $questions[$id]->update(['position' => $index + 1]);
            }
        });
    }

    private function lockDraft(Quiz $quiz): Quiz
    {
        $locked = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);

        if ($locked->status !== Quiz::STATUS_DRAFT) {
            throw ValidationException::withMessages([
                'quiz' => 'Tarik kuis ke draft sebelum mengubah pertanyaan.',
            ]);
        }

        return $locked;
    }
}
