<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('task_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('task_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->unsignedSmallInteger('version')->default(1);
            $table->boolean('current_marker')->nullable()->default(true);
            $table->longText('answer_text')->nullable();
            $table->json('attachment_paths')->nullable();
            $table->dateTime('submitted_at');
            $table->boolean('is_late')->default(false);
            $table->string('grading_status', 20)->default('ungraded');
            $table->decimal('score', 8, 2)->nullable();
            $table->text('feedback')->nullable();
            $table->string('publication_status', 20)->default('draft');
            $table->foreignId('graded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('graded_at')->nullable();
            $table->dateTime('published_at')->nullable();
            $table->timestamps();

            $table->unique(['task_id', 'student_id', 'version']);
            $table->unique(['task_id', 'student_id', 'current_marker']);
            $table->index(['task_id', 'grading_status', 'publication_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('task_submissions');
    }
};
