<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ClassMemberController extends Controller
{
    public function store(Request $request, SchoolClass $schoolClass): RedirectResponse
    {
        Gate::authorize('manageMembers', $schoolClass);

        $data = $request->validate([
            'student_ids' => ['required', 'array', 'min:1', 'max:100'],
            'student_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('users', 'id')->where('role', 'murid')->where('is_active', true),
            ],
        ]);

        try {
            DB::transaction(function () use ($data, $schoolClass) {
                $now = now();

                DB::table('class_members')->insert(array_map(fn ($id) => [
                    'school_class_id' => $schoolClass->id,
                    'academic_year_id' => $schoolClass->academic_year_id,
                    'student_id' => $id,
                    'started_at' => $now->toDateString(),
                    'created_at' => $now,
                    'updated_at' => $now,
                ], $data['student_ids']));
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'student_ids' => 'Ada murid yang sudah punya kelas di tahun ajaran ini.',
            ]);
        }

        return back();
    }

    public function destroy(SchoolClass $schoolClass, User $student): RedirectResponse
    {
        Gate::authorize('manageMembers', $schoolClass);

        $updated = DB::table('class_members')
            ->where('school_class_id', $schoolClass->id)
            ->where('student_id', $student->id)
            ->where('active_marker', true)
            ->update([
                'status' => 'removed',
                'active_marker' => null,
                'ended_at' => now()->toDateString(),
                'updated_at' => now(),
            ]);

        abort_if($updated === 0, 404);

        return back();
    }
}