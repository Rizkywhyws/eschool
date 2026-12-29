<?php

use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\Course;
use App\Models\LearningMaterial;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function makeTeacherAssignment(User $teacher, string $courseCode = 'MAT-1'): TeacherAssignment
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
    $course = Course::create(['code' => $courseCode, 'name' => "Mapel {$courseCode}"]);

    return TeacherAssignment::create([
        'teacher_id' => $teacher->id,
        'course_id' => $course->id,
        'school_class_id' => $class->id,
    ]);
}

test('teacher can create view update and delete learning material with private pdf', function () {
    Storage::fake('local');
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = makeTeacherAssignment($teacher);

    $this->actingAs($teacher)
        ->post(route('teacher.materials.store'), [
            'teacher_assignment_id' => $assignment->id,
            'title' => 'Persamaan Linear',
            'description' => 'Materi pengantar persamaan linear.',
            'video_url' => '',
            'pdf' => UploadedFile::fake()->create('materi.pdf', 100, 'application/pdf'),
            'status' => LearningMaterial::STATUS_PUBLISHED,
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('teacher.materials.index'));

    $material = LearningMaterial::query()->firstOrFail();
    $pdfPath = $material->pdf_path;
    expect($pdfPath)->not->toBeNull();
    Storage::disk('local')->assertExists($pdfPath);

    $this->actingAs($teacher)
        ->get(route('teacher.materials.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/materials')
            ->where('materials.data.0.title', 'Persamaan Linear')
            ->where('materials.data.0.assignment.class_name', 'X RPL 1'),
        );

    $this->get(route('teacher.materials.show', $material))
        ->assertInertia(fn (Assert $page) => $page
            ->component('teacher/material-detail')
            ->where('material.id', $material->id)
            ->where('material.status', 'published'),
        );

    $this->get(route('teacher.materials.file', $material))->assertOk();

    $this->put(route('teacher.materials.update', $material), [
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Persamaan Linear Revisi',
        'description' => 'Materi revisi.',
        'video_url' => 'https://example.test/video',
        'remove_pdf' => true,
        'status' => LearningMaterial::STATUS_DRAFT,
    ])->assertSessionHasNoErrors();

    expect($material->fresh()->title)->toBe('Persamaan Linear Revisi')
        ->and($material->fresh()->pdf_path)->toBeNull();
    Storage::disk('local')->assertMissing($pdfPath);

    $this->delete(route('teacher.materials.destroy', $material))
        ->assertRedirect(route('teacher.materials.index'));
    $this->assertDatabaseMissing('learning_materials', ['id' => $material->id]);
});

test('material requires a video link or pdf and validates pdf files', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $assignment = makeTeacherAssignment($teacher);
    $base = [
        'teacher_assignment_id' => $assignment->id,
        'title' => 'Materi',
        'description' => 'Deskripsi',
        'video_url' => '',
        'status' => 'draft',
    ];

    $this->actingAs($teacher)
        ->post(route('teacher.materials.store'), $base)
        ->assertSessionHasErrors('video_url');

    $this->post(route('teacher.materials.store'), [
        ...$base,
        'pdf' => UploadedFile::fake()->create('materi.txt', 10, 'text/plain'),
    ])->assertSessionHasErrors('pdf');

    $this->assertDatabaseCount('learning_materials', 0);
});

test('teacher can only manage materials from their own assignments', function () {
    $teacher = User::factory()->create(['role' => UserRole::Guru]);
    $otherTeacher = User::factory()->create(['role' => UserRole::Guru]);
    $ownAssignment = makeTeacherAssignment($teacher, 'OWN-1');
    $otherAssignment = makeTeacherAssignment($otherTeacher, 'OTHER-1');
    $material = LearningMaterial::create([
        'teacher_assignment_id' => $otherAssignment->id,
        'title' => 'Materi privat',
        'description' => 'Tidak boleh diakses Guru lain.',
        'video_url' => 'https://example.test/video',
        'status' => 'draft',
    ]);

    $this->actingAs($teacher)
        ->get(route('teacher.materials.show', $material))
        ->assertForbidden();
    $this->get(route('teacher.materials.file', $material))->assertForbidden();
    $this->put(route('teacher.materials.update', $material), [
        'teacher_assignment_id' => $ownAssignment->id,
        'title' => 'Upaya ubah',
        'description' => 'Tidak boleh.',
        'video_url' => 'https://example.test/video',
        'status' => 'published',
    ])->assertForbidden();

    $this->post(route('teacher.materials.store'), [
        'teacher_assignment_id' => $otherAssignment->id,
        'title' => 'Upaya buat',
        'description' => 'Assignment milik Guru lain.',
        'video_url' => 'https://example.test/video',
        'status' => 'draft',
    ])->assertSessionHasErrors('teacher_assignment_id');
});
