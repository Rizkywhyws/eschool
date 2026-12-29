<?php

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\SchoolClass;
use App\Models\Task;
use App\Models\TaskSubmission;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function makeTaskAssignment(User $teacher, string $code = 'TASK-1'): TeacherAssignment
{
    $year = AcademicYear::firstOrCreate(
        ['name' => '2026/2027'],
        [
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'status' => AcademicYear::STATUS_ACTIVE,
        ],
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

function enrollTaskStudent(User $student, TeacherAssignment $assignment): void
{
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
}

function makeTask(TeacherAssignment $assignment, array $overrides = []): Task
{
    return Task::create([
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Latihan Bab 1',
        'instructions' => 'Kerjakan soal berikut dengan lengkap.',
        'due_at' => now()->addDay(),
        'submission_mode' => Task::SUBMISSION_BOTH,
        'status' => Task::STATUS_PUBLISHED,
        ...$overrides,
    ]);
}

test('task grade history uses an explicitly named short composite index', function () {
    expect(Schema::hasIndex(
        'task_submission_grade_histories',
        'tsgh_submission_changed_idx',
    ))->toBeTrue();
});

test('teacher can create update view and delete a task without submissions', function () {
    Storage::fake('local');
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = makeTaskAssignment($teacher);

    $this->actingAs($teacher)
        ->post(route('teacher.assignments.store'), [
            'teacher_assignment_id' => $assignment->id,
            'title' => 'Latihan Bab 1',
            'instructions' => 'Kerjakan latihan.',
            'due_at' => now()->addDays(3)->format('Y-m-d H:i:s'),
            'submission_mode' => 'both',
            'status' => 'published',
            'attachments' => [UploadedFile::fake()->create('lembar-soal.pdf', 100, 'application/pdf')],
        ])
        ->assertSessionHasNoErrors();

    $task = Task::query()->firstOrFail();
    expect($task->attachment_paths)->toHaveCount(1);
    Storage::disk('local')->assertExists($task->attachment_paths[0]);

    $this->get(route('teacher.assignments'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/assignments')
            ->where('tasks.data.0.title', 'Latihan Bab 1')
            ->where('tasks.data.0.submissions_count', 0),
        );

    $this->get(route('teacher.assignments.show', $task))
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/assignment-detail')
            ->where('task.title', 'Latihan Bab 1')
            ->where('students.total', 0),
        );

    $this->get(route('teacher.assignments.attachments.show', [$task, 0]))->assertOk();

    $this->put(route('teacher.assignments.update', $task), [
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Latihan Bab 1 Revisi',
        'instructions' => 'Instruksi diperbarui.',
        'due_at' => now()->addDays(4)->format('Y-m-d H:i:s'),
        'submission_mode' => 'text',
        'status' => 'draft',
        'remove_attachments' => [0],
    ])->assertSessionHasNoErrors();

    expect($task->fresh()->title)->toBe('Latihan Bab 1 Revisi')
        ->and($task->fresh()->submission_mode)->toBe(Task::SUBMISSION_TEXT)
        ->and($task->fresh()->attachment_paths)->toBe([]);
    Storage::disk('local')->assertMissing($task->attachment_paths[0]);

    $this->delete(route('teacher.assignments.destroy', $task))
        ->assertRedirect(route('teacher.assignments'));
    $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
});

test('teacher can review submissions and grade with history and separate publication state', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid, 'name' => 'Ayu Murid']);
    $assignment = makeTaskAssignment($teacher);
    enrollTaskStudent($student, $assignment);
    $task = makeTask($assignment);
    $submission = TaskSubmission::create([
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 1,
        'current_marker' => true,
        'answer_text' => 'Jawaban Murid',
        'attachment_paths' => [],
        'submitted_at' => now(),
        'is_late' => true,
        'grading_status' => TaskSubmission::GRADING_UNGRADED,
        'publication_status' => TaskSubmission::PUBLICATION_DRAFT,
    ]);

    $this->actingAs($teacher)
        ->get(route('teacher.assignments.show', $task))
        ->assertInertia(fn (Assert $page) => $page
            ->where('students.data.0.name', 'Ayu Murid')
            ->where('students.data.0.submission.id', $submission->id)
            ->where('students.data.0.submission.is_late', true),
        );

    $this->get(route('teacher.assignments.submissions.show', [$task, $submission]))
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/task-submission-detail')
            ->where('submission.answer_text', 'Jawaban Murid')
            ->where('submission.history', []),
        );

    $this->put(route('teacher.assignments.update', $task), [
        'teacher_assignment_id' => $assignment->id,
        'title' => $task->title,
        'instructions' => $task->instructions,
        'due_at' => now()->addDays(2)->format('Y-m-d H:i:s'),
        'submission_mode' => 'text',
        'status' => 'published',
    ])->assertSessionHasErrors('submission_mode');
    $this->put(route('teacher.assignments.update', $task), [
        'teacher_assignment_id' => $assignment->id,
        'title' => $task->title,
        'instructions' => $task->instructions,
        'due_at' => now()->addDays(2)->format('Y-m-d H:i:s'),
        'submission_mode' => 'both',
        'status' => 'published',
    ])->assertSessionHasErrors('due_at');

    $this->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
        'score' => '89.25',
        'feedback' => 'Bagus.',
        'publication_status' => 'published',
    ])->assertSessionHasNoErrors();

    expect($submission->fresh()->grading_status)->toBe(TaskSubmission::GRADING_GRADED)
        ->and($submission->fresh()->publication_status)->toBe(TaskSubmission::PUBLICATION_PUBLISHED)
        ->and($submission->fresh()->score)->toBe('89.25');
    $this->assertDatabaseCount('task_submission_grade_histories', 1);

    $this->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
        'score' => '90',
        'feedback' => 'Revisi penilaian.',
        'publication_status' => 'draft',
    ])->assertSessionHasNoErrors();

    expect($submission->fresh()->publication_status)->toBe(TaskSubmission::PUBLICATION_DRAFT);
    $this->assertDatabaseCount('task_submission_grade_histories', 2);
});

test('teacher can only view and manage tasks and submissions from their own assignments', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $otherTeacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = makeTaskAssignment($otherTeacher, 'OTHER-1');
    $task = makeTask($assignment);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $submission = TaskSubmission::create([
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 1,
        'current_marker' => true,
        'answer_text' => 'Jawaban',
        'submitted_at' => now(),
        'is_late' => false,
        'grading_status' => 'ungraded',
        'publication_status' => 'draft',
    ]);

    $this->actingAs($teacher)
        ->get(route('teacher.assignments.show', $task))
        ->assertForbidden();
    $this->put(route('teacher.assignments.update', $task), [])->assertForbidden();
    $this->delete(route('teacher.assignments.destroy', $task))->assertForbidden();
    $this->get(route('teacher.assignments.submissions.show', [$task, $submission]))->assertForbidden();
    $this->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
        'score' => 90,
        'publication_status' => 'published',
    ])->assertForbidden();
});

test('task validation enforces owned assignment submission mode and attachment policy', function () {
    Storage::fake('local');
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $otherTeacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = makeTaskAssignment($teacher, 'OWN-1');
    $otherAssignment = makeTaskAssignment($otherTeacher, 'OTHER-1');
    $base = [
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Tugas',
        'instructions' => 'Instruksi',
        'due_at' => now()->addDay()->format('Y-m-d H:i:s'),
        'submission_mode' => 'both',
        'status' => 'draft',
    ];

    $this->actingAs($teacher)
        ->post(route('teacher.assignments.store'), [...$base, 'teacher_assignment_id' => $otherAssignment->id])
        ->assertSessionHasErrors('teacher_assignment_id');
    $this->post(route('teacher.assignments.store'), [...$base, 'submission_mode' => 'video'])
        ->assertSessionHasErrors('submission_mode');
    $this->post(route('teacher.assignments.store'), [
        ...$base,
        'attachments' => [UploadedFile::fake()->create('bad.exe', 12, 'application/octet-stream')],
    ])->assertSessionHasErrors('attachments.0');
    $this->post(route('teacher.assignments.store'), [
        ...$base,
        'attachments' => [UploadedFile::fake()->create('besar.pdf', 10241, 'application/pdf')],
    ])->assertSessionHasErrors('attachments.0');
    $this->post(route('teacher.assignments.store'), [
        ...$base,
        'attachments' => array_map(
            fn (int $index) => UploadedFile::fake()->create("file-{$index}.pdf", 10, 'application/pdf'),
            range(1, 4),
        ),
    ])->assertSessionHasErrors('attachments');

    $this->assertDatabaseCount('tasks', 0);
});

test('grades require a score from zero to one hundred with at most two decimal places', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    $task = makeTask($assignment);
    $submission = TaskSubmission::create([
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 1,
        'current_marker' => true,
        'answer_text' => 'Jawaban',
        'submitted_at' => now(),
        'is_late' => false,
        'grading_status' => 'ungraded',
        'publication_status' => 'draft',
    ]);

    $this->actingAs($teacher)
        ->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
            'score' => '100.001',
            'publication_status' => 'published',
        ])
        ->assertSessionHasErrors('score');
    $this->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
        'score' => '-1',
        'publication_status' => 'draft',
    ])->assertSessionHasErrors('score');
    $this->put(route('teacher.assignments.submissions.grade', [$task, $submission]), [
        'score' => '101',
        'publication_status' => 'draft',
    ])->assertSessionHasErrors('score');
});

test('student submissions use server time accept late initial work and lock replacements after deadline', function () {
    Storage::fake('local');
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    enrollTaskStudent($student, $assignment);
    $task = makeTask($assignment, [
        'submission_mode' => Task::SUBMISSION_TEXT,
        'due_at' => now()->subMinute(),
    ]);

    $response = $this->actingAs($student)
        ->postJson(route('student.tasks.submissions.store', $task), [
            'answer_text' => 'Jawaban terlambat',
        ])
        ->assertCreated()
        ->assertJsonPath('is_late', true)
        ->assertJsonPath('version', 1);

    $response->assertJsonStructure(['id', 'submitted_at', 'grading_status']);
    $this->postJson(route('student.tasks.submissions.store', $task), [
        'answer_text' => 'Perubahan setelah deadline',
    ])->assertForbidden();

    $this->assertDatabaseHas('task_submissions', [
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 1,
        'current_marker' => true,
        'is_late' => true,
    ]);
    $this->assertDatabaseCount('task_submissions', 1);
});

test('student submission input follows the text file or both mode selected by teacher', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    enrollTaskStudent($student, $assignment);
    $task = makeTask($assignment, ['submission_mode' => Task::SUBMISSION_BOTH]);

    $this->actingAs($student)
        ->postJson(route('student.tasks.submissions.store', $task), ['answer_text' => 'Jawaban tanpa file'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('attachments');
    $this->postJson(route('student.tasks.submissions.store', $task), [
        'attachments' => [UploadedFile::fake()->create('jawaban.pdf', 10, 'application/pdf')],
    ])->assertUnprocessable()->assertJsonValidationErrors('answer_text');

    $task->update(['submission_mode' => Task::SUBMISSION_FILE]);
    $this->postJson(route('student.tasks.submissions.store', $task), [
        'answer_text' => 'Tidak diizinkan',
        'attachments' => [UploadedFile::fake()->create('jawaban.pdf', 10, 'application/pdf')],
    ])->assertUnprocessable()->assertJsonValidationErrors('answer_text');

    $task->update(['submission_mode' => Task::SUBMISSION_TEXT]);
    $this->postJson(route('student.tasks.submissions.store', $task), [
        'answer_text' => 'Jawaban teks saja',
    ])->assertCreated();
});

test('student may replace a submission before deadline and previous version remains traceable', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    enrollTaskStudent($student, $assignment);
    $task = makeTask($assignment, ['submission_mode' => Task::SUBMISSION_TEXT]);

    $this->actingAs($student)
        ->postJson(route('student.tasks.submissions.store', $task), ['answer_text' => 'Jawaban awal'])
        ->assertCreated()
        ->assertJsonPath('version', 1);
    $this->postJson(route('student.tasks.submissions.store', $task), ['answer_text' => 'Jawaban revisi'])
        ->assertOk()
        ->assertJsonPath('version', 2);

    $this->assertDatabaseHas('task_submissions', [
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 1,
        'current_marker' => null,
        'answer_text' => 'Jawaban awal',
    ]);
    $this->assertDatabaseHas('task_submissions', [
        'task_id' => $task->id,
        'student_id' => $student->id,
        'version' => 2,
        'current_marker' => true,
        'answer_text' => 'Jawaban revisi',
    ]);
});

test('student file submissions validate allowed attachment count type and private storage', function () {
    Storage::fake('local');
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $student = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    enrollTaskStudent($student, $assignment);
    $task = makeTask($assignment, ['submission_mode' => Task::SUBMISSION_FILE]);
    $files = array_map(
        fn (int $index) => UploadedFile::fake()->create("jawaban-{$index}.pdf", 10, 'application/pdf'),
        range(1, 5),
    );

    $this->actingAs($student)
        ->postJson(route('student.tasks.submissions.store', $task), ['attachments' => $files])
        ->assertCreated()
        ->assertJsonPath('is_late', false);

    $submission = TaskSubmission::query()->firstOrFail();
    expect($submission->attachment_paths)->toHaveCount(5);
    foreach ($submission->attachment_paths as $path) {
        Storage::disk('local')->assertExists($path);
    }

    $this->postJson(route('student.tasks.submissions.store', $task), [
        'attachments' => array_map(
            fn (int $index) => UploadedFile::fake()->create("lebih-{$index}.pdf", 10, 'application/pdf'),
            range(1, 6),
        ),
    ])->assertUnprocessable()->assertJsonValidationErrors('attachments');
    $this->postJson(route('student.tasks.submissions.store', $task), [
        'attachments' => [UploadedFile::fake()->create('program.exe', 10, 'application/octet-stream')],
    ])->assertUnprocessable()->assertJsonValidationErrors('attachments.0');

    $this->actingAs($teacher)
        ->get(route('teacher.assignments.submissions.files.show', [$task, $submission, 0]))
        ->assertOk();
    $this->get(route('teacher.assignments.submissions.files.show', [$task, $submission, 5]))
        ->assertNotFound();
});

test('task with submissions cannot be deleted and unauthorized students cannot submit', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $otherStudent = User::factory()->create(['role' => UserRole::Murid]);
    $assignment = makeTaskAssignment($teacher);
    $task = makeTask($assignment);
    TaskSubmission::create([
        'task_id' => $task->id,
        'student_id' => $otherStudent->id,
        'version' => 1,
        'current_marker' => true,
        'answer_text' => 'Jawaban',
        'submitted_at' => now(),
        'is_late' => false,
        'grading_status' => 'ungraded',
        'publication_status' => 'draft',
    ]);

    $this->actingAs($teacher)
        ->delete(route('teacher.assignments.destroy', $task))
        ->assertSessionHasErrors('task');
    $this->assertDatabaseHas('tasks', ['id' => $task->id]);

    $this->actingAs($otherStudent)
        ->postJson(route('student.tasks.submissions.store', $task), ['answer_text' => 'Tidak terdaftar'])
        ->assertForbidden();
});
