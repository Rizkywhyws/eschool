<?php

namespace App\Console\Commands;

use App\Actions\Quizzes\FinalizeQuizAttempt;
use App\Models\QuizAttempt;
use Illuminate\Console\Command;

class FinalizeExpiredQuizAttempts extends Command
{
    protected $signature = 'quizzes:finalize-expired';

    protected $description = 'Kumpulkan attempt kuis yang waktunya sudah habis';

    public function handle(FinalizeQuizAttempt $finalize): int
    {
        QuizAttempt::query()
            ->where('status', QuizAttempt::STATUS_IN_PROGRESS)
            ->where('expires_at', '<', now()->subSeconds(QuizAttempt::GRACE_SECONDS))
            ->chunkById(100, function ($attempts) use ($finalize): void {
                foreach ($attempts as $attempt) {
                    $finalize->expire($attempt);
                }
            });

        return self::SUCCESS;
    }
}
