<?php

use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Auth\ActivationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', fn() => to_route(Auth::check() ? 'dashboard' : 'login'))
    ->name('home');

Route::middleware('guest')->group(function () {
    Route::get('activate', [ActivationController::class, 'create'])
        ->name('activation.create');

    Route::post('activate', [ActivationController::class, 'store'])
        ->middleware('throttle:activation')
        ->name('activation.store');
});

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('dashboard', fn(Request $request) => to_route(
        $request->user()->role->dashboardRoute()
    ))->name('dashboard');

    Route::middleware('role:admin')
        ->prefix('admin')
        ->name('admin.')
        ->group(function () {
            Route::get('dashboard', DashboardController::class)->name('dashboard');

            Route::inertia('classes', 'admin/classes')->name('classes.index');

            Route::get('users', [UserController::class, 'index'])
                ->name('users.index');

            Route::post('users', [UserController::class, 'store'])
                ->name('users.store');

            Route::post('users/bulk', [UserController::class, 'bulkStore'])
                ->name('users.bulk');

            Route::patch('users/{user}', [UserController::class, 'update'])
                ->name('users.update');

            Route::patch('users/{user}/status', [UserController::class, 'updateStatus'])
                ->name('users.status');

            Route::delete('users/{user}', [UserController::class, 'destroy'])
                ->name('users.destroy');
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

require __DIR__ . '/settings.php';