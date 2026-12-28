<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('promotion_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('source_class_id')->constrained('school_classes')->restrictOnDelete();
            $table->foreignId('target_academic_year_id')->constrained('academic_years')->restrictOnDelete();
            $table->foreignId('processed_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('processed_at');
        });

        Schema::create('promotion_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('promotion_batch_id')->constrained()->restrictOnDelete();
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('source_academic_year_id')->constrained('academic_years')->restrictOnDelete();
            $table->foreignId('target_class_id')->nullable()->constrained('school_classes')->restrictOnDelete();
            $table->string('action', 10);
            $table->boolean('processed_marker')->nullable();

            $table->unique(['student_id', 'source_academic_year_id', 'processed_marker'], 'promotion_once_per_year');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('promotion_records');
        Schema::dropIfExists('promotion_batches');
    }
};
