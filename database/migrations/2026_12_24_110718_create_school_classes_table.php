<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_classes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50);
            $table->string('level', 3);
            $table->string('academic_year', 9)->index();
            $table->foreignId('homeroom_teacher_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamps();
            $table->unique(['name', 'academic_year']);
            $table->unique(['homeroom_teacher_id', 'academic_year']);
            $table->unique(['id', 'academic_year']);
        });

        Schema::create('class_student', function (Blueprint $table) {
            $table->unsignedBigInteger('school_class_id');
            $table->foreignId('student_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->string('academic_year', 9);
            $table->timestamps();
            $table->primary(['school_class_id', 'student_id']);
            $table->unique(['student_id', 'academic_year']);
            $table->foreign(['school_class_id', 'academic_year'])
                ->references(['id', 'academic_year'])
                ->on('school_classes')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_student');
        Schema::dropIfExists('school_classes');
    }
};
