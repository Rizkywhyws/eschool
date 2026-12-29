<?php

namespace App\Actions\Quizzes;

use App\Models\Quiz;
use App\Models\QuizQuestion;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ManageQuiz
{
    /** @param array<string, mixed> $data */
    public function update(Quiz $quiz, array $data): void
    {
        DB::transaction(function () use ($quiz, $data): void {
            $locked = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);
            $closesAt = Carbon::parse($data['closes_at']);
            $changesAssignment = (int) $data['teacher_assignment_id'] !== $locked->teacher_assignment_id;

            if ($locked->attempts()->exists()) {
                $errors = [];

                if ($changesAssignment) {
                    $errors['teacher_assignment_id'] = 'Kelas tidak dapat diubah setelah kuis dikerjakan.';
                }

                if (! Carbon::parse($data['opens_at'])->equalTo($locked->opens_at)) {
                    $errors['opens_at'] = 'Jadwal buka tidak dapat diubah setelah kuis dikerjakan.';
                }

                if ((int) $data['duration_minutes'] !== $locked->duration_minutes) {
                    $errors['duration_minutes'] = 'Durasi tidak dapat diubah setelah kuis dikerjakan.';
                }

                if ($data['multi_select_scoring'] !== $locked->multi_select_scoring) {
                    $errors['multi_select_scoring'] = 'Aturan skor tidak dapat diubah setelah kuis dikerjakan.';
                }

                if ($closesAt->lessThan($locked->closes_at)) {
                    $errors['closes_at'] = 'Jadwal tutup hanya dapat diperpanjang setelah kuis dikerjakan.';
                }

                if ($errors !== []) {
                    throw ValidationException::withMessages($errors);
                }
            }

            if ($locked->status === Quiz::STATUS_PUBLISHED) {
                if ($changesAssignment) {
                    throw ValidationException::withMessages([
                        'teacher_assignment_id' => 'Tarik kuis ke draft untuk memindahkan kelas.',
                    ]);
                }

                if (! $closesAt->equalTo($locked->closes_at) && $closesAt->lessThanOrEqualTo(now())) {
                    throw ValidationException::withMessages([
                        'closes_at' => 'Jadwal tutup kuis yang terbit harus di masa mendatang.',
                    ]);
                }
            }

            $locked->update($data);
        });
    }

    public function delete(Quiz $quiz): void
    {
        DB::transaction(function () use ($quiz): void {
            $locked = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);

            if ($locked->attempts()->exists()) {
                throw ValidationException::withMessages([
                    'quiz' => 'Kuis yang sudah dikerjakan tidak dapat dihapus agar riwayat tetap tersimpan.',
                ]);
            }

            $locked->questions()->get()->each(function (QuizQuestion $question): void {
                $question->options()->delete();
                $question->delete();
            });
            $locked->delete();
        });
    }

    public function publish(Quiz $quiz): void
    {
        DB::transaction(function () use ($quiz): void {
            $locked = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);

            if ($locked->status === Quiz::STATUS_PUBLISHED) {
                return;
            }

            $questions = $locked->questions()->with('options')->get();

            if ($questions->isEmpty()) {
                throw ValidationException::withMessages([
                    'quiz' => 'Tambahkan minimal satu pertanyaan sebelum menerbitkan.',
                ]);
            }

            $hasIncomplete = $questions->contains(function (QuizQuestion $question): bool {
                if ($question->isEssay()) {
                    return false;
                }

                $correct = $question->options->where('is_correct', true)->count();

                return $question->options->count() < 2
                    || $correct < 1
                    || ($question->type === QuizQuestion::TYPE_SINGLE && $correct !== 1);
            });

            if ($hasIncomplete) {
                throw ValidationException::withMessages([
                    'quiz' => 'Ada pertanyaan yang pilihan atau kunci jawabannya belum lengkap.',
                ]);
            }

            if ($locked->closes_at->lessThanOrEqualTo(now())) {
                throw ValidationException::withMessages([
                    'quiz' => 'Jadwal tutup sudah lewat. Perbarui jadwal terlebih dahulu.',
                ]);
            }

            $locked->update([
                'status' => Quiz::STATUS_PUBLISHED,
                'published_at' => now(),
            ]);
        });
    }

    public function unpublish(Quiz $quiz): void
    {
        DB::transaction(function () use ($quiz): void {
            $locked = Quiz::query()->lockForUpdate()->findOrFail($quiz->id);

            if ($locked->attempts()->exists()) {
                throw ValidationException::withMessages([
                    'quiz' => 'Kuis yang sudah dikerjakan tidak dapat ditarik ke draft.',
                ]);
            }

            $locked->update([
                'status' => Quiz::STATUS_DRAFT,
                'published_at' => null,
            ]);
        });
    }
}
