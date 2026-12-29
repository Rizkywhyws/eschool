<?php

namespace App\Http\Controllers\Teacher;

use App\Actions\Quizzes\ManageQuizQuestions;
use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\QuizQuestionRequest;
use App\Http\Requests\Teacher\ReorderQuizQuestionsRequest;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class QuizQuestionController extends Controller
{
    public function __construct(private readonly ManageQuizQuestions $questions) {}

    public function store(QuizQuestionRequest $request, Quiz $quiz): RedirectResponse
    {
        $this->questions->save($quiz, null, $request->validated());

        return back()->with('success', 'Pertanyaan ditambahkan.');
    }

    public function update(QuizQuestionRequest $request, Quiz $quiz, QuizQuestion $question): RedirectResponse
    {
        $this->questions->save($quiz, $question, $request->validated());

        return back()->with('success', 'Pertanyaan diperbarui.');
    }

    public function destroy(Quiz $quiz, QuizQuestion $question): RedirectResponse
    {
        Gate::authorize('update', $quiz);
        $this->questions->delete($quiz, $question);

        return back()->with('success', 'Pertanyaan dihapus.');
    }

    public function reorder(ReorderQuizQuestionsRequest $request, Quiz $quiz): RedirectResponse
    {
        $this->questions->reorder($quiz, $request->validated('question_ids'));

        return back()->with('success', 'Urutan pertanyaan disimpan.');
    }
}
