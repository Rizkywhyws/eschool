<?php

use App\Actions\Quizzes\StartQuizAttempt;
use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

function guruQuizAssignment(User $teacher, string $code = 'GQ-1'): TeacherAssignment
{
    $year = AcademicYear::firstOrCreate(
        ['name' => '2026/2027'],
        ['start_date' => '2026-07-01', 'end_date' => '2027-06-30', 'status' => AcademicYear::STATUS_ACTIVE],
    );
    $class = SchoolClass::firstOrCreate(
        ['academic_year_id' => $year->id, 'name' => 'X RPL 1'],
        ['level' => 'X'],
    );
    $course = Course::create(['code' => $code, 'name' => "Mapel {$code}"]);

    return TeacherAssignment::create([
        'teacher_id' => $teacher->id,
        'course_id' => $course->id,
        'school_class_id' => $class->id,
    ]);
}

function guruQuizPayload(TeacherAssignment $assignment, array $overrides = []): array
{
    return [
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Kuis Jaringan',
        'description' => null,
        'instructions' => 'Kerjakan dengan teliti.',
        'opens_at' => now()->subHour()->startOfMinute()->toIso8601String(),
        'closes_at' => now()->addDay()->startOfMinute()->toIso8601String(),
        'duration_minutes' => 30,
        'multi_select_scoring' => 'exact',
        'show_answer_key' => false,
        ...$overrides,
    ];
}

function guruQuizQuestion(array $overrides = []): array
{
    return [
        'type' => 'single_choice',
        'prompt' => 'Perangkat penghubung antarjaringan adalah?',
        'points' => 10,
        'options' => [
            ['text' => 'Router', 'is_correct' => true],
            ['text' => 'Monitor', 'is_correct' => false],
        ],
        ...$overrides,
    ];
}

function guruQuizDraft(): array
{
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = guruQuizAssignment($teacher);

    test()->actingAs($teacher)->post(route('teacher.quizzes.store'), guruQuizPayload($assignment));

    return [$teacher, $assignment, Quiz::query()->sole()];
}

test('a new quiz is a draft and its schedule is stored in utc', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = guruQuizAssignment($teacher);

    $this->actingAs($teacher)
        ->post(route('teacher.quizzes.store'), guruQuizPayload($assignment, [
            'opens_at' => '2027-01-04T08:00:00+07:00',
            'closes_at' => '2027-01-04T10:00:00+07:00',
        ]))
        ->assertSessionHasNoErrors();

    $quiz = Quiz::query()->sole();

    expect($quiz->status)->toBe('draft')
        ->and($quiz->opens_at->format('Y-m-d H:i'))->toBe('2027-01-04 01:00');
});

test('a teacher cannot create a quiz on another teacher assignment', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $other = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = guruQuizAssignment($other);

    $response = $this->actingAs($teacher)
        ->post(route('teacher.quizzes.store'), guruQuizPayload($assignment));

    dump([
        'status' => $response->status(),
        'redirect' => $response->headers->get('Location'),
        'exception' => $response->exception?->getMessage(),
    ]);

    $response->assertSessionHasErrors('teacher_assignment_id');
});

test('other teachers and students cannot manage the quiz', function () {
    [, , $quiz] = guruQuizDraft();
    $intruder = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);

    $this->actingAs($intruder)->get(route('teacher.quizzes.show', $quiz))->assertForbidden();
    $this->actingAs($intruder)->delete(route('teacher.quizzes.destroy', $quiz))->assertForbidden();
    $this->actingAs($intruder)
        ->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion())
        ->assertForbidden();
    $this->actingAs($student)->get(route('teacher.quizzes.show', $quiz))->assertForbidden();
});

test('questions can be added updated reordered and removed', function () {
    [, , $quiz] = guruQuizDraft();

    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion())->assertSessionHasNoErrors();
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion([
        'type' => 'essay',
        'prompt' => 'Jelaskan fungsi switch.',
        'options' => [],
    ]))->assertSessionHasNoErrors();

    [$first, $second] = $quiz->questions()->get()->all();

    $this->put(route('teacher.quizzes.questions.update', [$quiz, $first]), guruQuizQuestion(['points' => 25]))
        ->assertSessionHasNoErrors();
    $this->put(route('teacher.quizzes.questions.reorder', $quiz), ['question_ids' => [$second->id, $first->id]])
        ->assertSessionHasNoErrors();

    expect($quiz->questions()->pluck('id')->all())->toBe([$second->id, $first->id])
        ->and($first->refresh()->points)->toBe('25.00')
        ->and($first->options()->count())->toBe(2);

    $this->delete(route('teacher.quizzes.questions.destroy', [$quiz, $second]))->assertSessionHasNoErrors();

    expect($first->refresh()->position)->toBe(1);
});

test('a single choice question needs exactly one correct option', function () {
    [, , $quiz] = guruQuizDraft();

    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion([
        'options' => [
            ['text' => 'A', 'is_correct' => true],
            ['text' => 'B', 'is_correct' => true],
        ],
    ]))->assertSessionHasErrors('options');
});

test('a question from another quiz is not found', function () {
    [, $assignment, $quiz] = guruQuizDraft();
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion());
    $this->post(route('teacher.quizzes.store'), guruQuizPayload($assignment));
    $otherQuiz = Quiz::query()->latest('id')->firstOrFail();

    $this->delete(route('teacher.quizzes.questions.destroy', [$otherQuiz, $quiz->questions()->firstOrFail()]))
        ->assertNotFound();
});

test('publishing needs a question and then locks the questions', function () {
    [, , $quiz] = guruQuizDraft();

    $this->post(route('teacher.quizzes.publish', $quiz))->assertSessionHasErrors('quiz');
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion());
    $this->post(route('teacher.quizzes.publish', $quiz))->assertSessionHasNoErrors();
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion())
        ->assertSessionHasErrors('quiz');

    expect($quiz->refresh()->status)->toBe('published')
        ->and($quiz->questions()->count())->toBe(1);
});

test('an attempted quiz keeps its history and can only be extended', function () {
    [$teacher, $assignment, $quiz] = guruQuizDraft();
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion());
    $this->post(route('teacher.quizzes.publish', $quiz));

    $student = User::factory()->create(['role' => UserRole::Murid]);
    DB::table('class_members')->insert([
        'school_class_id' => $assignment->school_class_id,
        'academic_year_id' => $assignment->schoolClass->academic_year_id,
        'student_id' => $student->id,
        'status' => 'active',
        'active_marker' => true,
        'started_at' => now()->toDateString(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    app(StartQuizAttempt::class)->handle($quiz->refresh(), $student);

    $current = guruQuizPayload($assignment, [
        'opens_at' => $quiz->opens_at->toIso8601String(),
        'closes_at' => $quiz->closes_at->toIso8601String(),
    ]);

    $this->actingAs($teacher)->delete(route('teacher.quizzes.destroy', $quiz))->assertSessionHasErrors('quiz');
    $this->post(route('teacher.quizzes.unpublish', $quiz))->assertSessionHasErrors('quiz');
    $this->put(route('teacher.quizzes.update', $quiz), [...$current, 'duration_minutes' => 60])
        ->assertSessionHasErrors('duration_minutes');
    $this->put(route('teacher.quizzes.update', $quiz), [
        ...$current,
        'closes_at' => $quiz->closes_at->addDay()->toIso8601String(),
    ])->assertSessionHasNoErrors();
});

test('the preview does not include the answer key', function () {
    [, , $quiz] = guruQuizDraft();
    $this->post(route('teacher.quizzes.questions.store', $quiz), guruQuizQuestion());

    $this->get(route('teacher.quizzes.preview', $quiz))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/quiz-preview', false)
            ->has('questions.0.options', 2)
            ->missing('questions.0.options.0.is_correct'));
});
