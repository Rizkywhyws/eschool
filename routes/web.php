<?php

use App\Http\Controllers\Admin\AcademicYearController;
use App\Http\Controllers\Admin\ActivationHistoryController;
use App\Http\Controllers\Admin\ClassMemberController;
use App\Http\Controllers\Admin\CourseController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\PromotionController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\Admin\SchoolClassController;
use App\Http\Controllers\Admin\TeacherAssignmentController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\UserImportController;
use App\Http\Controllers\Auth\ActivationController;
use App\Http\Controllers\Student\QuizController as StudentQuizController;
use App\Http\Controllers\Student\TaskSubmissionController;
use App\Http\Controllers\Teacher\LearningMaterialController;
use App\Http\Controllers\Teacher\QuizController;
use App\Http\Controllers\Teacher\QuizQuestionController;
use App\Http\Controllers\Teacher\TaskController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => to_route(Auth::check() ? 'dashboard' : 'login'))
    ->name('home');

Route::middleware('guest')->group(function () {
    Route::get('activate', [ActivationController::class, 'create'])
        ->name('activation.create');

    Route::post('activate', [ActivationController::class, 'store'])
        ->middleware('throttle:activation')
        ->name('activation.store');
});

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('dashboard', fn (Request $request) => to_route(
        $request->user()->role->dashboardRoute()
    ))->name('dashboard');

    Route::middleware('role:admin')
        ->prefix('admin')
        ->name('admin.')
        ->group(function () {
            Route::get('dashboard', DashboardController::class)->name('dashboard');

            Route::controller(SchoolClassController::class)
                ->prefix('classes')
                ->name('classes.')
                ->group(function () {
                    Route::get('/', 'index')->name('index');
                    Route::post('/', 'store')->name('store');
                    Route::put('{schoolClass}', 'update')->name('update');
                    Route::delete('{schoolClass}', 'destroy')->name('destroy');
                });

            Route::controller(ClassMemberController::class)
                ->prefix('classes/{schoolClass}/members')
                ->name('classes.members.')
                ->group(function () {
                    Route::get('import/template', 'downloadTemplate')->name('import.template');
                    Route::post('import/preview', 'previewImport')->name('import.preview');
                    Route::post('import', 'import')->name('import');
                    Route::post('/', 'store')->name('store');
                    Route::post('{student}/transfer', 'transfer')->name('transfer');
                    Route::delete('{student}', 'destroy')->name('destroy');
                });

            Route::controller(AcademicYearController::class)
                ->prefix('academicYear')
                ->name('academic-years.')
                ->group(function () {
                    Route::get('/', 'index')->name('index');
                    Route::post('/', 'store')->name('store');
                    Route::put('{academicYear}', 'update')->name('update');
                    Route::delete('{academicYear}', 'destroy')->name('destroy');
                });

            Route::resource('courses', CourseController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::resource('assignments', TeacherAssignmentController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::resource('schedules', ScheduleController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::get('promotions', [PromotionController::class, 'index'])
                ->name('promotions.index');
            Route::post('promotions', [PromotionController::class, 'store'])
                ->name('promotions.store');
            Route::get('users', [UserController::class, 'index'])
                ->name('users.index');
            Route::post('users', [UserController::class, 'store'])
                ->name('users.store');
            Route::patch('users/{user}', [UserController::class, 'update'])
                ->name('users.update');
            Route::patch('users/{user}/status', [UserController::class, 'updateStatus'])
                ->name('users.status');
            Route::delete('users/{user}', [UserController::class, 'destroy'])
                ->name('users.destroy');

            Route::get('users/import/template/{role}', [UserImportController::class, 'template']);
            Route::post('users/import/preview', [UserImportController::class, 'preview'])
                ->middleware('throttle:user-import');
            Route::post('users/import', [UserImportController::class, 'store'])
                ->middleware('throttle:user-import');
            Route::get('activations', ActivationHistoryController::class);
        });

    Route::middleware('role:guru')
        ->prefix('teacher')
        ->name('teacher.')
        ->group(function () {
            Route::inertia('dashboard', 'teacher/dashboard')->name('dashboard');
            Route::inertia('classes', 'teacher/classes')->name('classes');
            Route::inertia('calendar', 'teacher/calendar')->name('calendar');
            Route::get('materials', [LearningMaterialController::class, 'index'])->name('materials.index');
            Route::post('materials', [LearningMaterialController::class, 'store'])->name('materials.store');
            Route::get('materials/{learningMaterial}', [LearningMaterialController::class, 'show'])->name('materials.show');
            Route::put('materials/{learningMaterial}', [LearningMaterialController::class, 'update'])->name('materials.update');
            Route::delete('materials/{learningMaterial}', [LearningMaterialController::class, 'destroy'])->name('materials.destroy');
            Route::get('materials/{learningMaterial}/file', [LearningMaterialController::class, 'file'])->name('materials.file');
            Route::get('assignments', [TaskController::class, 'index'])->name('assignments');
            Route::post('assignments', [TaskController::class, 'store'])->name('assignments.store');
            Route::get('assignments/{task}', [TaskController::class, 'show'])->name('assignments.show');
            Route::put('assignments/{task}', [TaskController::class, 'update'])->name('assignments.update');
            Route::delete('assignments/{task}', [TaskController::class, 'destroy'])->name('assignments.destroy');
            Route::get('assignments/{task}/attachments/{attachment}', [TaskController::class, 'taskAttachment'])
                ->name('assignments.attachments.show');
            Route::get('assignments/{task}/submissions/{submission}', [TaskController::class, 'submission'])
                ->name('assignments.submissions.show');
            Route::get('assignments/{task}/submissions/{submission}/files/{attachment}', [TaskController::class, 'submissionAttachment'])
                ->name('assignments.submissions.files.show');
            Route::put('assignments/{task}/submissions/{submission}/grade', [TaskController::class, 'grade'])
                ->name('assignments.submissions.grade');

            Route::controller(QuizController::class)->group(function () {
                Route::get('quizzes', 'index')->name('quizzes');
                Route::post('quizzes', 'store')->name('quizzes.store');
                Route::get('quizzes/{quiz}', 'show')->name('quizzes.show');
                Route::get('quizzes/{quiz}/preview', 'preview')->name('quizzes.preview');
                Route::put('quizzes/{quiz}', 'update')->name('quizzes.update');
                Route::delete('quizzes/{quiz}', 'destroy')->name('quizzes.destroy');
                Route::post('quizzes/{quiz}/publish', 'publish')->name('quizzes.publish');
                Route::post('quizzes/{quiz}/unpublish', 'unpublish')->name('quizzes.unpublish');
            });

            Route::controller(QuizQuestionController::class)
                ->prefix('quizzes/{quiz}/questions')
                ->name('quizzes.questions.')
                ->scopeBindings()
                ->group(function () {
                    Route::post('/', 'store')->name('store');
                    Route::put('order', 'reorder')->name('reorder');
                    Route::put('{question}', 'update')->whereNumber('question')->name('update');
                    Route::delete('{question}', 'destroy')->whereNumber('question')->name('destroy');
                });

            Route::inertia('attendance', 'teacher/attendance')->name('attendance');
            Route::inertia('analytics', 'teacher/analytics')->name('analytics');
        });

    Route::middleware('role:murid')
        ->prefix('student')
        ->name('student.')
        ->group(function () {
            Route::inertia('dashboard', 'dashboard')->name('dashboard');
            Route::post('tasks/{task}/submissions', [TaskSubmissionController::class, 'store'])
                ->name('tasks.submissions.store');

            Route::controller(StudentQuizController::class)->group(function () {
                Route::get('quizzes', 'index')->name('quizzes.index');
                Route::get('quizzes/{quiz}', 'show')->name('quizzes.show');
                Route::post('quizzes/{quiz}/attempts', 'start')->name('quizzes.start');
                Route::get('quiz-attempts/{attempt}', 'attempt')->name('attempts.show');
                Route::put('quiz-attempts/{attempt}/answers', 'save')
                    ->middleware('throttle:120,1')
                    ->name('attempts.save');
                Route::post('quiz-attempts/{attempt}/submit', 'submit')->name('attempts.submit');
            });
        });
});

require __DIR__.'/settings.php';
