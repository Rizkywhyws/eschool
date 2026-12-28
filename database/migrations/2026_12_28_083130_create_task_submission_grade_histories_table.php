<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const INDEX_NAME = 'tsgh_submission_changed_idx';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('task_submission_grade_histories')) {
            if (! Schema::hasIndex('task_submission_grade_histories', self::INDEX_NAME)) {
                Schema::table('task_submission_grade_histories', function (Blueprint $table) {
                    $table->index(['task_submission_id', 'changed_at'], self::INDEX_NAME);
                });
            }

            return;
        }

        Schema::create('task_submission_grade_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_submission_id')->constrained()->restrictOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->restrictOnDelete();
            $table->decimal('score', 8, 2)->nullable();
            $table->text('feedback')->nullable();
            $table->string('grading_status', 20);
            $table->string('publication_status', 20);
            $table->dateTime('changed_at');

            $table->index(['task_submission_id', 'changed_at'], self::INDEX_NAME);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('task_submission_grade_histories');
    }
};
