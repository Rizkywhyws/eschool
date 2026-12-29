<?php

namespace App\Http\Controllers\Teacher;

use App\Actions\Quizzes\ManageQuiz;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\QuizRequest;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\TeacherAssignment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Quiz::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:draft,published'],
            'assignment_id' => ['nullable', 'integer'],
        ]);
        $teacherId = $request->user()->id;
        $search = trim($filters['search'] ?? '');

        $quizzes = Quiz::query()
            ->with(['assignment.course:id,name', 'assignment.schoolClass.academicYear:id,name'])
            ->withCount(['questions', 'attempts'])
            ->withSum('questions', 'points')
            ->whereHas('assignment', fn (Builder $query) => $query->where('teacher_id', $teacherId))
            ->when($search !== '', fn (Builder $query) => $query->where('title', 'like', "%{$search}%"))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['assignment_id'] ?? null, fn (Builder $query, $id) => $query->where('teacher_assignment_id', $id))
            ->latest('updated_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Quiz $quiz): array => $this->quizData($quiz));

        return Inertia::render('teacher/quizzes', [
            'quizzes' => $quizzes,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'assignment_id' => $filters['assignment_id'] ?? '',
            ],
            'assignments' => $this->assignmentOptions($teacherId),
        ]);
    }

    public function store(QuizRequest $request): RedirectResponse
    {
        $quiz = Quiz::create($request->validated());

        return to_route('teacher.quizzes.show', $quiz)->with('success', 'Kuis berhasil dibuat.');
    }

    public function show(Request $request, Quiz $quiz): Response
    {
        Gate::authorize('view', $quiz);
        $this->loadSummary($quiz);

        return Inertia::render('teacher/quiz-detail', [
            'quiz' => $this->quizData($quiz),
            'questions' => $this->questionData($quiz, withKey: true),
            'assignments' => $this->assignmentOptions($request->user()->id),
        ]);
    }

    public function preview(Quiz $quiz): Response
    {
        Gate::authorize('view', $quiz);
        $this->loadSummary($quiz);

        return Inertia::render('teacher/quiz-preview', [
            'quiz' => $this->quizData($quiz),
            'questions' => $this->questionData($quiz, withKey: false),
        ]);
    }

    public function update(QuizRequest $request, Quiz $quiz, ManageQuiz $manage): RedirectResponse
    {
        $manage->update($quiz, $request->validated());

        return back()->with('success', 'Kuis berhasil diperbarui.');
    }

    public function destroy(Quiz $quiz, ManageQuiz $manage): RedirectResponse
    {
        Gate::authorize('delete', $quiz);
        $manage->delete($quiz);

        return to_route('teacher.quizzes')->with('success', 'Kuis berhasil dihapus.');
    }

    public function publish(Quiz $quiz, ManageQuiz $manage): RedirectResponse
    {
        Gate::authorize('update', $quiz);
        $manage->publish($quiz);

        return back()->with('success', 'Kuis berhasil diterbitkan.');
    }

    public function unpublish(Quiz $quiz, ManageQuiz $manage): RedirectResponse
    {
        Gate::authorize('update', $quiz);
        $manage->unpublish($quiz);

        return back()->with('success', 'Kuis ditarik ke draft.');
    }

    private function loadSummary(Quiz $quiz): void
    {
        $quiz->load(['assignment.course:id,name', 'assignment.schoolClass.academicYear:id,name'])
            ->loadCount(['questions', 'attempts'])
            ->loadSum('questions', 'points');
    }

    /** @return array<string, mixed> */
    private function quizData(Quiz $quiz): array
    {
        return [
            'id' => $quiz->id,
            'title' => $quiz->title,
            'description' => $quiz->description,
            'instructions' => $quiz->instructions,
            'opens_at' => $quiz->opens_at->toIso8601String(),
            'closes_at' => $quiz->closes_at->toIso8601String(),
            'duration_minutes' => $quiz->duration_minutes,
            'multi_select_scoring' => $quiz->multi_select_scoring,
            'show_answer_key' => $quiz->show_answer_key,
            'status' => $quiz->status,
            'questions_count' => (int) $quiz->getAttribute('questions_count'),
            'attempts_count' => (int) $quiz->getAttribute('attempts_count'),
            'total_points' => (float) $quiz->getAttribute('questions_sum_points'),
            'assignment' => [
                'id' => $quiz->teacher_assignment_id,
                'class_name' => $quiz->assignment->schoolClass->name,
                'course_name' => $quiz->assignment->course->name,
                'academic_year' => $quiz->assignment->schoolClass->academicYear->name,
            ],
        ];
    }

    /** @return list<array<string, mixed>> */
    private function questionData(Quiz $quiz, bool $withKey): array
    {
        return array_values(
            $quiz->questions()
                ->with('options')
                ->get()
                ->map(fn (QuizQuestion $question): array => [
                    'id' => $question->id,
                    'type' => $question->type,
                    'prompt' => $question->prompt,
                    'points' => (float) $question->points,
                    'position' => $question->position,
                    'options' => $question->options
                        ->map(fn (QuizOption $option): array => [
                            'id' => $option->id,
                            'text' => $option->text,
                            ...($withKey ? ['is_correct' => $option->is_correct] : []),
                        ])
                        ->values()
                        ->all(),
                ])
                ->all(),
        );
    }

    /** @return list<array{id: int, label: string}> */
    private function assignmentOptions(int $teacherId): array
    {
        return array_values(
            TeacherAssignment::query()
                ->with(['course:id,name', 'schoolClass.academicYear:id,name'])
                ->where('teacher_id', $teacherId)
                ->orderByDesc('id')
                ->get()
                ->map(fn (TeacherAssignment $assignment): array => [
                    'id' => $assignment->id,
                    'label' => "{$assignment->schoolClass->name} - {$assignment->course->name} ({$assignment->schoolClass->academicYear->name})",
                ])
                ->all(),
        );
    }
}
