<?php

namespace App\Http\Controllers\Student;

use App\Actions\Quizzes\FinalizeQuizAttempt;
use App\Actions\Quizzes\SaveQuizAnswers;
use App\Actions\Quizzes\StartQuizAttempt;
use App\Actions\Quizzes\SubmitQuizAttempt;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SaveQuizAnswersRequest as StudentSaveQuizAnswersRequest;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function __construct(private readonly FinalizeQuizAttempt $finalize) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'course_id' => ['nullable', 'integer'],
        ]);
        $studentId = $request->user()->id;
        $search = trim($filters['search'] ?? '');

        QuizAttempt::query()
            ->where('student_id', $studentId)
            ->where('status', QuizAttempt::STATUS_IN_PROGRESS)
            ->get()
            ->each(fn (QuizAttempt $attempt) => $this->finalize->expire($attempt));

        $courses = $this->visibleQuizzes($studentId)
            ->with('assignment.course:id,name')
            ->get()
            ->map(fn (Quiz $quiz) => $quiz->assignment->course)
            ->unique('id')
            ->sortBy('name')
            ->map(fn ($course): array => ['id' => $course->id, 'name' => $course->name])
            ->values();

        $quizzes = $this->visibleQuizzes($studentId)
            ->with([
                'assignment.course:id,name',
                'assignment.schoolClass:id,name',
                'attempts' => fn ($query) => $query->where('student_id', $studentId),
            ])
            ->withCount('questions')
            ->withSum('questions', 'points')
            ->when($search !== '', fn (Builder $query) => $query->where('title', 'like', "%{$search}%"))
            ->when($filters['course_id'] ?? null, fn (Builder $query, $courseId) => $query->whereHas(
                'assignment',
                fn (Builder $assignment) => $assignment->where('course_id', $courseId),
            ))
            ->orderByDesc('opens_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Quiz $quiz): array => $this->quizData($quiz, $quiz->attempts->first()));

        return Inertia::render('student/quizzes', [
            'quizzes' => $quizzes,
            'courses' => $courses,
            'filters' => [
                'search' => $search,
                'course_id' => $filters['course_id'] ?? '',
            ],
        ]);
    }

    public function show(Request $request, Quiz $quiz): Response
    {
        $attempt = $quiz->attempts()->where('student_id', $request->user()->id)->first();

        if ($attempt === null) {
            Gate::authorize('attempt', $quiz);
        } else {
            $attempt = $this->finalize->expire($attempt);
        }

        $quiz->load(['assignment.course:id,name', 'assignment.schoolClass:id,name'])
            ->loadCount('questions')
            ->loadSum('questions', 'points');

        return Inertia::render('student/quiz-detail', [
            'quiz' => $this->quizData($quiz, $attempt),
            'attemptId' => $attempt?->id,
        ]);
    }

    public function start(Request $request, Quiz $quiz, StartQuizAttempt $start): RedirectResponse
    {
        $attempt = $start->handle($quiz, $request->user());

        return to_route('student.attempts.show', $attempt);
    }

    public function attempt(QuizAttempt $attempt): Response|RedirectResponse
    {
        Gate::authorize('work', $attempt);
        $attempt = $this->finalize->expire($attempt);

        if (! $attempt->isInProgress()) {
            return to_route('student.quizzes.show', $attempt->quiz_id)
                ->with('success', 'Jawaban sudah dikumpulkan.');
        }

        $quiz = $attempt->quiz;

        return Inertia::render('student/quiz-attempt', [
            'attempt' => [
                'id' => $attempt->id,
                'expires_at' => $attempt->expires_at->toIso8601String(),
                'server_now' => now()->toIso8601String(),
            ],
            'quiz' => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'instructions' => $quiz->instructions,
            ],
            'questions' => $quiz->questions()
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
                        ])
                        ->values()
                        ->all(),
                ]),
            'answers' => $attempt->answers()->get()->map(fn (QuizAnswer $answer): array => [
                'question_id' => $answer->quiz_question_id,
                'selected_option_ids' => $answer->selected_option_ids ?? [],
                'answer_text' => $answer->answer_text ?? '',
            ]),
        ]);
    }

    public function save(
        StudentSaveQuizAnswersRequest $request,
        QuizAttempt $attempt,
        SaveQuizAnswers $save,
    ): JsonResponse {
        $save->handle($attempt, $request->user(), $request->validated('answers'));

        return response()->json(['saved_at' => now()->toIso8601String()]);
    }

    public function submit(
        StudentSaveQuizAnswersRequest $request,
        QuizAttempt $attempt,
        SubmitQuizAttempt $submit,
    ): RedirectResponse {
        $submit->handle($attempt, $request->user(), $request->validated('answers'));

        return to_route('student.quizzes.show', $attempt->quiz_id)
            ->with('success', 'Jawaban berhasil dikumpulkan.');
    }

    /** @return Builder<Quiz> */
    private function visibleQuizzes(int $studentId): Builder
    {
        return Quiz::query()
            ->where('status', Quiz::STATUS_PUBLISHED)
            ->where(function (Builder $query) use ($studentId): void {
                $query
                    ->whereHas('assignment', fn (Builder $assignment) => $assignment->whereExists(
                        fn (QueryBuilder $member) => $member
                            ->selectRaw('1')
                            ->from('class_members')
                            ->join('school_classes', 'school_classes.id', '=', 'class_members.school_class_id')
                            ->whereColumn('class_members.school_class_id', 'teacher_assignments.school_class_id')
                            ->whereColumn('class_members.academic_year_id', 'school_classes.academic_year_id')
                            ->where('class_members.student_id', $studentId)
                            ->where('class_members.status', 'active')
                            ->where('class_members.active_marker', true),
                    ))
                    ->orWhereHas('attempts', fn (Builder $attempt) => $attempt->where('student_id', $studentId));
            });
    }

    /** @return array<string, mixed> */
    private function quizData(Quiz $quiz, ?QuizAttempt $attempt): array
    {
        $state = match (true) {
            $attempt?->isInProgress() => 'in_progress',
            $attempt?->published_at !== null => 'result',
            $attempt !== null => 'submitted',
            now()->lessThan($quiz->opens_at) => 'upcoming',
            now()->greaterThanOrEqualTo($quiz->closes_at) => 'missed',
            default => 'open',
        };

        return [
            'id' => $quiz->id,
            'title' => $quiz->title,
            'description' => $quiz->description,
            'instructions' => $quiz->instructions,
            'opens_at' => $quiz->opens_at->toIso8601String(),
            'closes_at' => $quiz->closes_at->toIso8601String(),
            'duration_minutes' => $quiz->duration_minutes,
            'questions_count' => (int) $quiz->getAttribute('questions_count'),
            'total_points' => (float) $quiz->getAttribute('questions_sum_points'),
            'course_name' => $quiz->assignment->course->name,
            'class_name' => $quiz->assignment->schoolClass->name,
            'state' => $state,
        ];
    }
}
