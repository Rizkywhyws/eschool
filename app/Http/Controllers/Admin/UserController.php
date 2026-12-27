<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Users\CreateUserWithActivation;
use App\Actions\Users\SaveUserProfile;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\SchoolClass;
use App\Models\TeacherAssignment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in(['guru', 'murid'])],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        $search = trim($validated['search'] ?? '');

        $users = User::query()
            ->manageable()
            ->select([
                'id',
                'user_code',
                'name',
                'email',
                'role',
                'is_active',
                'activated_at',
                'created_at',
            ])
            ->with(['teacherProfile', 'studentProfile'])
            ->when($search !== '', fn ($query) => $query->search($search))
            ->when(
                $validated['role'] ?? null,
                fn ($query, $role) => $query->where('role', $role),
            )
            ->when(
                $validated['status'] ?? null,
                fn ($query, $status) => $query->where('is_active', $status === 'active'),
            )
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'user_code' => $user->user_code,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'is_active' => $user->is_active,
                'activated_at' => $user->activated_at?->format('d M Y H:i'),
                'created_at' => $user->created_at->format('d M Y'),
                'profile' => ($user->role === UserRole::Guru
                    ? $user->teacherProfile
                    : $user->studentProfile)?->only([
                        'nip',
                        'nis',
                        'nisn',
                        'phone',
                        'address',
                        'major',
                    ]),
            ]);

        return Inertia::render('admin/users', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => $validated['role'] ?? '',
                'status' => $validated['status'] ?? '',
            ],
            'stats' => $this->stats(),
            'importPreview' => session('import_preview'),
            'classOptions' => SchoolClass::with('academicYear')
                ->orderByDesc('academic_year_id')
                ->orderBy('name')
                ->get()
                ->map(fn ($class) => [
                    'id' => $class->id,
                    'label' => "{$class->name} · {$class->academicYear->name}",
                ]),
        ]);
    }

    public function store(
        StoreUserRequest $request,
        CreateUserWithActivation $createUser,
    ): RedirectResponse {
        $card = $createUser->handle($request->validated());

        return to_route('admin.users.index')
            ->with('success', 'Pengguna berhasil ditambahkan. Simpan atau cetak kartu aktivasi.')
            ->with('activation_card', $card);
    }

    public function update(
        UpdateUserRequest $request,
        User $user,
        SaveUserProfile $saveProfile,
    ): RedirectResponse {
        $data = $request->validated();

        DB::transaction(function () use ($user, $data, $saveProfile) {
            $user->fill($data);

            if ($user->isDirty('email')) {
                $user->forceFill(['email_verified_at' => null]);
            }

            $user->save();

            $saveProfile->handle($user, $data);
        });

        return to_route('admin.users.index')
            ->with('success', 'Data pengguna berhasil diperbarui.');
    }

    public function updateStatus(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('updateStatus', $user);
        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $user->forceFill($validated)->save();

        return to_route('admin.users.index')
            ->with('success', 'Status akun berhasil diperbarui.');
    }

    public function destroy(User $user): RedirectResponse
    {
        Gate::authorize('delete', $user);

        $hasHistory = DB::table('school_classes')->where('homeroom_teacher_id', $user->id)->exists()
            || DB::table('class_members')->where('student_id', $user->id)->exists();

        if ($hasHistory) {
            return back()->withErrors(['user' => 'Akun terkait data kelas. Nonaktifkan saja.']);
        }

        if (TeacherAssignment::where('teacher_id', $user->id)->exists()) {
            return back()->withErrors(['user' => 'Guru masih punya penugasan. Nonaktifkan saja.']);
        }
        DB::transaction(function () use ($user) {
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
            DB::table('sessions')->where('user_id', $user->id)->delete();
            $user->delete();
        });

        return to_route('admin.users.index')->with('success', 'Akun pengguna berhasil dihapus.');
    }

    /**
     * @return array{
     *     total: int,
     *     guru: int,
     *     murid: int,
     *     active: int
     * }
     */
    private function stats(): array
    {
        $row = User::query()
            ->manageable()
            ->toBase()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COUNT(CASE WHEN role = ? THEN 1 END) as guru', [
                UserRole::Guru->value,
            ])
            ->selectRaw('COUNT(CASE WHEN role = ? THEN 1 END) as murid', [
                UserRole::Murid->value,
            ])
            ->selectRaw('COUNT(CASE WHEN is_active = ? THEN 1 END) as active', [
                true,
            ])
            ->first();

        return [
            'total' => (int) $row->total,
            'guru' => (int) $row->guru,
            'murid' => (int) $row->murid,
            'active' => (int) $row->active,
        ];
    }
}
