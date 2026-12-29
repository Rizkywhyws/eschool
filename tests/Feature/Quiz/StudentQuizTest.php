<?php

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

function studentQuizContext(): array
{
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'status' => AcademicYear::STATUS_ACTIVE,
    ]);
    $class = SchoolClass::create(['academic_year_id' => $year->id, 'name' => 'XI RPL 1', 'level' => 'XI']);
    $course = Course::create(['code' => 'SQ-1', 'name' => 'Pemrograman Web']);
    $assignment = TeacherAssignment::create([
        'teacher_id' => $teacher->id,
        'course_id' => $course->id,
        'school_class_id' => $class->id,
    ]);
    DB::table('class_members')->insert([
        'school_class_id' => $class->id,
        'academic_year_id' => $year->id,
        'student_id' => $student->id,
        'status' => 'active',
        'active_marker' => true,
        'started_at' => now()->toDateString(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $quiz = Quiz::create([
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Kuis HTML',
        'opens_at' => now()->subHour(),
        'closes_at' => now()->addDay(),
        'duration_minutes' => 20,
        'status' => Quiz::STATUS_PUBLISHED,
    ]);
    $question = $quiz->questions()->create([
        'type' => 'single_choice',
        'prompt' => 'Tag untuk tautan?',
        'points' => 10,
        'position' => 1,
    ]);
    $correct = $question->options()->create(['text' => 'a', 'is_correct' => true, 'position' => 1]);
    $question->options()->create(['text' => 'p', 'is_correct' => false, 'position' => 2]);

    $answers = [['question_id' => $question->id, 'selected_option_ids' => [$correct->id]]];

    return compact('student', 'quiz', 'answers');
}

test('only students of the class see the quiz', function () {
    ['student' => $student, 'quiz' => $quiz] = studentQuizContext();
    $outsider = User::factory()->create(['role' => UserRole::Murid]);

    $this->actingAs($student)->get(route('student.quizzes.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/quizzes', false)
            ->has('quizzes.data', 1));

    $this->actingAs($outsider)->get(route('student.quizzes.index'))
        ->assertInertia(fn (Assert $page) => $page->has('quizzes.data', 0));
    $this->get(route('student.quizzes.show', $quiz))->assertForbidden();
    $this->post(route('student.quizzes.start', $quiz))->assertForbidden();
});

test('a student can start save and submit without receiving the key', function () {
    ['student' => $student, 'quiz' => $quiz, 'answers' => $answers] = studentQuizContext();

    $this->actingAs($student)->post(route('student.quizzes.start', $quiz))->assertRedirect();
    $attempt = $quiz->attempts()->sole();

    $this->get(route('student.attempts.show', $attempt))
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/quiz-attempt', false)
            ->has('questions.0.options', 2)
            ->missing('questions.0.options.0.is_correct'));

    $this->putJson(route('student.attempts.save', $attempt), ['answers' => $answers])->assertOk();
    $this->post(route('student.attempts.submit', $attempt), ['answers' => $answers])
        ->assertRedirect(route('student.quizzes.show', $quiz));

    expect($attempt->refresh()->status)->toBe('submitted')
        ->and($attempt->final_score)->toBe('10.00');

    $this->putJson(route('student.attempts.save', $attempt), ['answers' => $answers])
        ->assertJsonValidationErrors('attempt');
});

test('another student cannot open or change the attempt', function () {
    ['student' => $student, 'quiz' => $quiz, 'answers' => $answers] = studentQuizContext();
    $this->actingAs($student)->post(route('student.quizzes.start', $quiz));
    $attempt = $quiz->attempts()->sole();
    $intruder = User::factory()->create(['role' => UserRole::Murid]);

    $this->actingAs($intruder)->get(route('student.attempts.show', $attempt))->assertForbidden();
    $this->putJson(route('student.attempts.save', $attempt), ['answers' => $answers])->assertForbidden();
    $this->post(route('student.attempts.submit', $attempt), ['answers' => $answers])->assertForbidden();
});

test('opening an expired attempt closes it', function () {
    ['student' => $student, 'quiz' => $quiz] = studentQuizContext();
    $this->actingAs($student)->post(route('student.quizzes.start', $quiz));
    $attempt = $quiz->attempts()->sole();

    $this->travel(21)->minutes();

    $this->get(route('student.attempts.show', $attempt))
        ->assertRedirect(route('student.quizzes.show', $quiz));

    expect($attempt->refresh()->submission_type)->toBe('timeout');
});
