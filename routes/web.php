<?php

use App\Http\Controllers\Admin\ActivationHistoryController;
use App\Http\Controllers\Admin\ClassMemberController;
use App\Http\Controllers\Admin\CourseController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ScheduleController;
use App\Http\Controllers\Admin\SchoolClassController;
use App\Http\Controllers\Admin\TeacherAssignmentController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\UserImportController;
use App\Http\Controllers\Auth\ActivationController;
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
                    Route::post('/', 'store')->name('store');
                    Route::delete('{student}', 'destroy')->name('destroy');
                });

            Route::resource('courses', CourseController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::resource('assignments', TeacherAssignmentController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::resource('schedules', ScheduleController::class)
                ->only(['index', 'store', 'update', 'destroy']);
            Route::inertia('promotions', 'admin/promotions')
                ->name('promotions.index');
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
        ->prefix('guru')
        ->name('guru.')
        ->group(function () {
            Route::inertia('dashboard', 'dashboard')->name('dashboard');
        });

    Route::middleware('role:murid')
        ->prefix('murid')
        ->name('murid.')
        ->group(function () {
            Route::inertia('dashboard', 'dashboard')->name('dashboard');
        });
});

require __DIR__.'/settings.php';
