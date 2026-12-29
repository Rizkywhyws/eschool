<?php

namespace App\Actions\Quizzes;

use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizQuestion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class SaveQuizAnswers
{
    public function __construct(private readonly FinalizeQuizAttempt $finalize) {}

    /**
     * @param  list<array{question_id: int|string, selected_option_ids?: list<int|string>|null, answer_text?: string|null}>  $answers
     */
    public function handle(QuizAttempt $attempt, User $student, array $answers): QuizAttempt
    {
        Gate::forUser($student)->authorize('work', $attempt);
        $expired = false;

        $saved = DB::transaction(function () use ($attempt, $answers, &$expired): QuizAttempt {
            $locked = QuizAttempt::query()->lockForUpdate()->findOrFail($attempt->id);

            if (! $locked->isInProgress()) {
                throw ValidationException::withMessages([
                    'attempt' => 'Jawaban sudah dikumpulkan dan tidak dapat diubah.',
                ]);
            }

            if ($locked->isPastDeadline()) {
                $this->finalize->handle($locked, QuizAttempt::SUBMITTED_BY_TIMEOUT);
                $expired = true;

                return $locked;
            }

            $this->write($locked, $answers);

            return $locked;
        });

        if ($expired) {
            throw ValidationException::withMessages([
                'attempt' => 'Waktu pengerjaan sudah habis. Jawaban terakhir yang tersimpan telah dikumpulkan.',
            ]);
        }

        return $saved;
    }

    /**
     * Harus dipanggil di dalam transaction dengan attempt yang sudah dikunci.
     *
     * @param  list<array{question_id: int|string, selected_option_ids?: list<int|string>|null, answer_text?: string|null}>  $answers
     */
    public function write(QuizAttempt $attempt, array $answers): void
    {
        $rows = $attempt->answers()
            ->with('question.options')
            ->get()
            ->keyBy('quiz_question_id');

        foreach ($answers as $input) {
            /** @var QuizAnswer|null $row */
            $row = $rows->get((int) $input['question_id']);

            if ($row === null) {
                throw ValidationException::withMessages([
                    'answers' => 'Ada pertanyaan yang bukan bagian dari kuis ini.',
                ]);
            }

            if ($row->question->isEssay()) {
                $text = trim((string) ($input['answer_text'] ?? ''));
                $row->update(['answer_text' => $text === '' ? null : $text]);

                continue;
            }

            $selected = array_values(array_unique(array_map(
                'intval',
                $input['selected_option_ids'] ?? [],
            )));
            $validIds = $row->question->options->modelKeys();

            if (array_diff($selected, $validIds) !== []) {
                throw ValidationException::withMessages([
                    'answers' => 'Ada pilihan jawaban yang tidak sesuai dengan pertanyaannya.',
                ]);
            }

            if ($row->question->type === QuizQuestion::TYPE_SINGLE && count($selected) > 1) {
                throw ValidationException::withMessages([
                    'answers' => 'Pertanyaan pilihan tunggal hanya menerima satu jawaban.',
                ]);
            }

            $row->update(['selected_option_ids' => $selected]);
        }
    }
}
