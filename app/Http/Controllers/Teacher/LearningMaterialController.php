<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\LearningMaterialRequest;
use App\Models\LearningMaterial;
use App\Models\TeacherAssignment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LearningMaterialController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', LearningMaterial::class);
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:draft,published'],
            'assignment_id' => ['nullable', 'integer'],
        ]);
        $teacherId = $request->user()->id;

        $materials = LearningMaterial::query()
            ->with(['assignment.course:id,name,code', 'assignment.schoolClass:id,name,academic_year_id', 'assignment.schoolClass.academicYear:id,name'])
            ->whereHas('assignment', fn (Builder $query) => $query->where('teacher_id', $teacherId))
            ->when(($search = trim($filters['search'] ?? '')) !== '', fn (Builder $query) => $query->where(
                fn (Builder $query) => $query->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%"),
            ))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['assignment_id'] ?? null, fn (Builder $query, int $assignmentId) => $query->where('teacher_assignment_id', $assignmentId))
            ->latest('updated_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (LearningMaterial $material): array => $this->materialData($material));

        return Inertia::render('teacher/materials', [
            'materials' => $materials,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'assignment_id' => $filters['assignment_id'] ?? '',
            ],
            'assignments' => TeacherAssignment::query()
                ->with(['course:id,name,code', 'schoolClass:id,name,academic_year_id', 'schoolClass.academicYear:id,name'])
                ->where('teacher_id', $teacherId)
                ->orderByDesc('id')
                ->get()
                ->map(fn (TeacherAssignment $assignment): array => [
                    'id' => $assignment->id,
                    'label' => "{$assignment->schoolClass->name} · {$assignment->course->name} · {$assignment->schoolClass->academicYear->name}",
                ])
                ->all(),
        ]);
    }

    public function show(Request $request, int $learningMaterial): Response
    {
        $material = LearningMaterial::query()
            ->with(['assignment.course:id,name,code', 'assignment.schoolClass:id,name,academic_year_id', 'assignment.schoolClass.academicYear:id,name'])
            ->findOrFail($learningMaterial);
        Gate::authorize('view', $material);

        return Inertia::render('teacher/material-detail', [
            'material' => $this->materialData($material),
            'fileUrl' => $material->pdf_path
                ? route('teacher.materials.file', $material)
                : null,
        ]);
    }

    public function store(LearningMaterialRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $path = $request->file('pdf')?->storeAs(
            'learning-materials/'.$data['teacher_assignment_id'],
            Str::uuid().'.pdf',
            'local',
        );

        if ($request->hasFile('pdf') && ! is_string($path)) {
            throw new RuntimeException('File materi tidak dapat disimpan.');
        }

        try {
            LearningMaterial::create([
                'teacher_assignment_id' => $data['teacher_assignment_id'],
                'title' => $data['title'],
                'description' => $data['description'],
                'video_url' => $data['video_url'] ?? null,
                'pdf_path' => $path,
                'status' => $data['status'],
            ]);
        } catch (\Throwable $exception) {
            if (is_string($path)) {
                Storage::disk('local')->delete($path);
            }

            throw $exception;
        }

        return to_route('teacher.materials.index')->with('success', 'Materi berhasil dibuat.');
    }

    public function update(LearningMaterialRequest $request, int $learningMaterial): RedirectResponse
    {
        $material = LearningMaterial::query()->findOrFail($learningMaterial);
        Gate::authorize('update', $material);
        $data = $request->validated();
        $newPath = $request->file('pdf')?->storeAs(
            'learning-materials/'.$data['teacher_assignment_id'],
            Str::uuid().'.pdf',
            'local',
        );

        if ($request->hasFile('pdf') && ! is_string($newPath)) {
            throw new RuntimeException('File materi tidak dapat disimpan.');
        }
        $oldPath = $material->pdf_path;

        try {
            DB::transaction(function () use ($material, $data, $newPath): void {
                $material->update([
                    'teacher_assignment_id' => $data['teacher_assignment_id'],
                    'title' => $data['title'],
                    'description' => $data['description'],
                    'video_url' => $data['video_url'] ?? null,
                    'pdf_path' => $newPath ?? ($data['remove_pdf'] ?? false ? null : $material->pdf_path),
                    'status' => $data['status'],
                ]);
            });
        } catch (\Throwable $exception) {
            if (is_string($newPath)) {
                Storage::disk('local')->delete($newPath);
            }

            throw $exception;
        }

        if (($newPath !== null || ($data['remove_pdf'] ?? false)) && $oldPath !== null) {
            Storage::disk('local')->delete($oldPath);
        }

        return to_route('teacher.materials.show', $material)->with('success', 'Materi berhasil diperbarui.');
    }

    public function destroy(int $learningMaterial): RedirectResponse
    {
        $material = LearningMaterial::query()->findOrFail($learningMaterial);
        Gate::authorize('delete', $material);
        $path = $material->pdf_path;
        $material->delete();

        if ($path !== null) {
            Storage::disk('local')->delete($path);
        }

        return to_route('teacher.materials.index')->with('success', 'Materi berhasil dihapus.');
    }

    public function file(int $learningMaterial): StreamedResponse
    {
        $material = LearningMaterial::query()->findOrFail($learningMaterial);
        Gate::authorize('view', $material);
        abort_unless($material->pdf_path !== null && Storage::disk('local')->exists($material->pdf_path), 404);

        return response()->streamDownload(function () use ($material): void {
            $stream = Storage::disk('local')->readStream($material->pdf_path);

            if (is_resource($stream)) {
                fpassthru($stream);
                fclose($stream);
            }
        }, basename($material->pdf_path));
    }

    /** @return array{id: int, title: string, description: string, video_url: string|null, has_pdf: bool, status: string, updated_at: string, assignment: array{id: int, class_name: string, course_name: string, academic_year: string}} */
    private function materialData(LearningMaterial $material): array
    {
        return [
            'id' => $material->id,
            'title' => $material->title,
            'description' => $material->description,
            'video_url' => $material->video_url,
            'has_pdf' => $material->pdf_path !== null,
            'status' => $material->status,
            'updated_at' => $material->updated_at->format('d M Y H:i'),
            'assignment' => [
                'id' => $material->teacher_assignment_id,
                'class_name' => $material->assignment->schoolClass->name,
                'course_name' => $material->assignment->course->name,
                'academic_year' => $material->assignment->schoolClass->academicYear->name,
            ],
        ];
    }
}
