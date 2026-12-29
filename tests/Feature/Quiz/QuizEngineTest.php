<?php

use App\Actions\Quizzes\GradeEssayAnswer;
use App\Actions\Quizzes\PublishQuizResults;
use App\Actions\Quizzes\SaveQuizAnswers;
use App\Actions\Quizzes\StartQuizAttempt;
use App\Actions\Quizzes\SubmitQuizAttempt;
use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use App\Services\QuizScorer;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

function quizEngineContext(): array
{
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);

    $year = AcademicYear::create([
        'name' => '2026/2027',
        'start_date' => '2026-07-01',
        'end_date' => '2027-06-30',
        'status' => AcademicYear::STATUS_ACTIVE,
    ]);
    $class = SchoolClass::create(['academic_year_id' => $year->id, 'name' => 'X RPL 1', 'level' => 'X']);
    $course = Course::create(['code' => 'QZ-1', 'name' => 'Basis Data']);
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
        'title' => 'Kuis Normalisasi',
        'opens_at' => now()->subHour(),
        'closes_at' => now()->addDay(),
        'duration_minutes' => 30,
        'status' => Quiz::STATUS_PUBLISHED,
    ]);

    $single = quizEngineQuestion($quiz, QuizQuestion::TYPE_SINGLE, 10, 1, [true, false]);
    $multiple = quizEngineQuestion($quiz, QuizQuestion::TYPE_MULTIPLE, 20, 2, [true, true, false]);
    $essay = quizEngineQuestion($quiz, QuizQuestion::TYPE_ESSAY, 70, 3);

    return compact('teacher', 'student', 'quiz', 'single', 'multiple', 'essay');
}

function quizEngineQuestion(Quiz $quiz, string $type, int $points, int $position, array $options = []): QuizQuestion
{
    $question = $quiz->questions()->create([
        'type' => $type,
        'prompt' => "Pertanyaan {$position}",
        'points' => $points,
        'position' => $position,
    ]);

    foreach ($options as $index => $isCorrect) {
        $question->options()->create([
            'text' => 'Pilihan '.($index + 1),
            'is_correct' => $isCorrect,
            'position' => $index + 1,
        ]);
    }

    return $question;
}

function quizEngineCorrectAnswer(QuizQuestion $question): array
{
    return [
        'question_id' => $question->id,
        'selected_option_ids' => $question->options()->where('is_correct', true)->pluck('id')->all(),
    ];
}

test('starting twice returns the same attempt with one row per question', function () {
    $context = quizEngineContext();

    $first = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);
    $second = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);

    expect($second->id)->toBe($first->id)
        ->and($first->answers()->count())->toBe(3)
        ->and($first->max_score)->toBe('100.00');
});

test('a student outside the class cannot start the quiz', function () {
    $context = quizEngineContext();
    $outsider = User::factory()->create(['role' => UserRole::Murid]);

    app(StartQuizAttempt::class)->handle($context['quiz'], $outsider);
})->throws(AuthorizationException::class);

test('objective answers are scored while the essay waits for the teacher', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);

    $attempt = app(SubmitQuizAttempt::class)->handle($attempt, $context['student'], [
        quizEngineCorrectAnswer($context['single']),
        quizEngineCorrectAnswer($context['multiple']),
        ['question_id' => $context['essay']->id, 'answer_text' => 'Jawaban esai'],
    ]);

    expect($attempt->auto_score)->toBe('30.00')
        ->and($attempt->final_score)->toBeNull()
        ->and($attempt->grading_status)->toBe('pending');
});

test('answers cannot be changed after submission', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);
    app(SubmitQuizAttempt::class)->handle($attempt, $context['student']);

    app(SaveQuizAnswers::class)->handle($attempt, $context['student'], [
        quizEngineCorrectAnswer($context['single']),
    ]);
})->throws(ValidationException::class);

test('late answers are ignored and the saved answers are submitted', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);
    app(SaveQuizAnswers::class)->handle($attempt, $context['student'], [
        quizEngineCorrectAnswer($context['single']),
    ]);

    $this->travel(31)->minutes();

    $attempt = app(SubmitQuizAttempt::class)->handle($attempt, $context['student'], [
        quizEngineCorrectAnswer($context['multiple']),
    ]);

    expect($attempt->submission_type)->toBe('timeout')
        ->and($attempt->auto_score)->toBe('10.00');
});

test('the scheduled command closes expired attempts', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);

    $this->travel(31)->minutes();
    $this->artisan('quizzes:finalize-expired')->assertSuccessful();

    expect($attempt->refresh()->status)->toBe('submitted');
});

test('an option from another question is rejected', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);

    app(SaveQuizAnswers::class)->handle($attempt, $context['student'], [[
        'question_id' => $context['single']->id,
        'selected_option_ids' => [$context['multiple']->options()->value('id')],
    ]]);
})->throws(ValidationException::class);

test('grading the essay completes the score and publishing releases it', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);
    app(SubmitQuizAttempt::class)->handle($attempt, $context['student'], [
        quizEngineCorrectAnswer($context['single']),
        quizEngineCorrectAnswer($context['multiple']),
    ]);

    expect(app(PublishQuizResults::class)->handle($context['quiz'], $context['teacher']))->toBe(0);

    $answer = $attempt->answers()->where('quiz_question_id', $context['essay']->id)->firstOrFail();
    app(GradeEssayAnswer::class)->handle($answer, $context['teacher'], 50, 'Cukup baik');

    expect($attempt->refresh()->final_score)->toBe('80.00')
        ->and($answer->gradeHistory()->count())->toBe(1)
        ->and(app(PublishQuizResults::class)->handle($context['quiz'], $context['teacher']))->toBe(1);
});

test('another teacher cannot grade the answer', function () {
    $context = quizEngineContext();
    $attempt = app(StartQuizAttempt::class)->handle($context['quiz'], $context['student']);
    app(SubmitQuizAttempt::class)->handle($attempt, $context['student']);
    $intruder = User::factory()->create(['role' => UserRole::Guru]);

    $answer = $attempt->answers()->where('quiz_question_id', $context['essay']->id)->firstOrFail();
    app(GradeEssayAnswer::class)->handle($answer, $intruder, 70, null);
})->throws(AuthorizationException::class);

test('partial scoring subtracts wrong choices and never goes below zero', function () {
    $score = fn (array $selected): float => QuizScorer::score(
        QuizQuestion::TYPE_MULTIPLE,
        30,
        [1, 2, 3],
        $selected,
        Quiz::SCORING_PARTIAL,
    );

    expect($score([1, 2]))->toBe(20.0)
        ->and($score([1, 2, 4]))->toBe(10.0)
        ->and($score([4]))->toBe(0.0);
});
