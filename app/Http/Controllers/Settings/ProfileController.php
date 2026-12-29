<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        try {
            $deleted = DB::transaction(function () use ($user): bool {
                $lockedUser = User::query()
                    ->lockForUpdate()
                    ->findOrFail($user->id);

                if ($this->hasAcademicReferences($lockedUser)) {
                    return false;
                }

                return $lockedUser->delete();
            });
        } catch (QueryException $exception) {
            if (! $this->isForeignKeyConstraintViolation($exception)) {
                throw $exception;
            }

            return back()->withErrors([
                'account' => 'Akun dengan riwayat akademik tidak dapat dihapus. Akun Anda tetap login; hubungi Admin untuk menonaktifkannya.',
            ]);
        }

        if (! $deleted) {
            return back()->withErrors([
                'account' => 'Akun dengan riwayat akademik tidak dapat dihapus. Akun Anda tetap login; hubungi Admin untuk menonaktifkannya.',
            ]);
        }

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function hasAcademicReferences(User $user): bool
    {
        $userId = $user->id;

        return DB::table('school_classes')->where('homeroom_teacher_id', $userId)->exists()
            || DB::table('class_members')->where('student_id', $userId)->exists()
            || DB::table('teacher_assignments')->where('teacher_id', $userId)->exists()
            || DB::table('promotion_batches')->where('processed_by', $userId)->exists()
            || DB::table('promotion_records')->where('student_id', $userId)->exists()
            || DB::table('task_submissions')->where('student_id', $userId)->exists()
            || DB::table('task_submissions')->where('graded_by', $userId)->exists()
            || DB::table('task_submission_grade_histories')->where('teacher_id', $userId)->exists();
    }

    private function isForeignKeyConstraintViolation(QueryException $exception): bool
    {
        $sqlState = $exception->errorInfo[0] ?? null;
        $driverCode = (int) ($exception->errorInfo[1] ?? 0);
        $driverMessage = strtolower((string) ($exception->errorInfo[2] ?? ''));

        return match (DB::connection()->getDriverName()) {
            'mysql', 'mariadb' => $sqlState === '23000' && $driverCode === 1451,
            'pgsql' => $sqlState === '23503',
            'sqlite' => str_contains($driverMessage, 'foreign key constraint failed'),
            'sqlsrv' => $driverCode === 547,
            default => false,
        };
    }
}
