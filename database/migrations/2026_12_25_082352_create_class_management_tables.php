<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['class_student', 'school_classes'] as $table) {
            if (Schema::hasTable($table)) {
                abort_if(DB::table($table)->exists(), 500, "Tabel {$table} sudah berisi data.");
                Schema::drop($table);
            }
        }

        Schema::create('academic_years', function (Blueprint $table) {
            $table->id();
            $table->string('name', 9)->unique();
            $table->timestamps();
        });

        Schema::create('school_classes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained()->restrictOnDelete();
            $table->string('name', 50);
            $table->string('level', 3);
            $table->foreignId('homeroom_teacher_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();

            $table->unique(['academic_year_id', 'name']);
            $table->unique(['academic_year_id', 'homeroom_teacher_id']);
            $table->unique(['id', 'academic_year_id']);
        });

        Schema::create('class_members', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('school_class_id');
            $table->unsignedBigInteger('academic_year_id');
            $table->foreignId('student_id')->constrained('users')->restrictOnDelete();
            $table->string('status', 20)->default('active');
            $table->boolean('active_marker')->nullable()->default(true);
            $table->date('started_at');
            $table->date('ended_at')->nullable();
            $table->timestamps();

            $table->foreign(['school_class_id', 'academic_year_id'])
                ->references(['id', 'academic_year_id'])
                ->on('school_classes')
                ->restrictOnDelete();
            $table->unique(['student_id', 'academic_year_id', 'active_marker']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_members');
        Schema::dropIfExists('school_classes');
        Schema::dropIfExists('academic_years');
    }
};
