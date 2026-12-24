<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\UserActivationCode;

class UserController extends Controller
{

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in(['guru', 'murid'])],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        $roles = [
            UserRole::Guru->value,
            UserRole::Murid->value,
        ];

        $search = trim($validated['search'] ?? '');

        $baseQuery = User::query()
            ->whereIn('role', $roles);

        $stats = DB::table('users')
            ->whereIn('role', $roles)
            ->selectRaw('COUNT(*) as total')
            ->selectRaw(
                'COUNT(CASE WHEN role = ? THEN 1 END) as guru',
                [UserRole::Guru->value],
            )
            ->selectRaw(
                'COUNT(CASE WHEN role = ? THEN 1 END) as murid',
                [UserRole::Murid->value],
            )
            ->selectRaw(
                'COUNT(CASE WHEN is_active = ? THEN 1 END) as active',
                [true],
            )
            ->first();

        $users = (clone $baseQuery)
            ->select([
                'id',
                'user_code',
                'name',
                'email',
                'role',
                'is_active',
                'created_at',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('user_code', 'like', "%{$search}%");
                });
            })
            ->when($validated['role'] ?? null, function ($query, $role) {
                $query->where('role', $role);
            })
            ->when($validated['status'] ?? null, function ($query, $status) {
                $query->where('is_active', $status === 'active');
            })
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn(User $user) => [
                'id' => $user->id,
                'user_code' => $user->user_code,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'is_active' => $user->is_active,
                'created_at' => $user->created_at->format('d M Y'),
            ]);

        return Inertia::render('admin/users', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => $validated['role'] ?? '',
                'status' => $validated['status'] ?? '',
            ],
            'stats' => [
                'total' => (int) $stats->total,
                'guru' => (int) $stats->guru,
                'murid' => (int) $stats->murid,
                'active' => (int) $stats->active,
            ],
        ]);
    }


    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(['guru', 'murid'])],
        ]);

        $validated['email'] = Str::lower(trim($validated['email']));

        $card = DB::transaction(
            fn() => $this->createUserWithActivation($validated)
        );

        return to_route('admin.users.index')
            ->with('success', 'Pengguna berhasil ditambahkan. Simpan atau cetak kartu aktivasi.')
            ->with('activation_card', $card);
    }

    public function bulkStore(Request $request): RedirectResponse
    {
        $rows = $request->input('users');

        if (is_array($rows)) {
            foreach ($rows as $index => $row) {
                if (is_array($row) && isset($row['email']) && is_string($row['email'])) {
                    $rows[$index]['email'] = Str::lower(trim($row['email']));
                }
            }

            $request->merge(['users' => $rows]);
        }

        $validated = $request->validate([
            'users' => ['required', 'array', 'min:1', 'max:50'],
            'users.*' => ['required', 'array:name,email,role'],
            'users.*.name' => ['required', 'string', 'max:255'],
            'users.*.email' => [
                'required',
                'email',
                'max:255',
                'distinct:ignore_case',
                Rule::unique('users', 'email'),
            ],
            'users.*.role' => ['required', Rule::in(['guru', 'murid'])],
        ]);

        $cards = DB::transaction(function () use ($validated) {
            $cards = [];

            foreach ($validated['users'] as $data) {
                $cards[] = $this->createUserWithActivation($data);
            }

            return $cards;
        });

        return to_route('admin.users.index')
            ->with('success', count($cards) . ' akun berhasil dibuat. Simpan atau cetak seluruh kartu aktivasi.')
            ->with('activation_cards', $cards);
    }

    private function createUserWithActivation(array $data): array
    {
        $user = new User();

        $user->fill([
            'name' => trim($data['name']),
            'email' => Str::lower(trim($data['email'])),
        ]);

        $user->forceFill([
            'role' => UserRole::from($data['role']),
            'password' => Str::random(64),
            'is_active' => true,
            'activated_at' => null,
        ]);

        $user->save();

        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $rawCode = '';

        for ($i = 0; $i < 8; $i++) {
            $rawCode .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }

        $expiresAt = now()->addDays(7);

        UserActivationCode::create([
            'user_id' => $user->id,
            'code_hash' => Hash::make($rawCode),
            'expires_at' => $expiresAt,
        ]);

        return [
            'name' => $user->name,
            'role' => $user->role->value,
            'user_code' => $user->user_code,
            'activation_code' => substr($rawCode, 0, 4) . '-' . substr($rawCode, 4),
            'expires_at' => $expiresAt->format('d M Y H:i'),
        ];
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $this->ensureManageable($user);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
        ]);

        $emailChanged = $user->email !== Str::lower($validated['email']);

        $user->fill([
            'name' => $validated['name'],
            'email' => Str::lower($validated['email']),
        ]);

        if ($emailChanged) {
            $user->forceFill([
                'email_verified_at' => null,
            ]);
        }

        $user->save();

        return to_route('admin.users.index')
            ->with('success', 'Data pengguna berhasil diperbarui.');
    }

    public function updateStatus(Request $request, User $user): RedirectResponse
    {
        $this->ensureManageable($user);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $user->forceFill([
            'is_active' => $validated['is_active'],
        ])->save();

        return to_route('admin.users.index')
            ->with('success', 'Status akun berhasil diperbarui.');
    }

    private function ensureManageable(User $user): void
    {
        abort_unless(
            in_array($user->role, [UserRole::Guru, UserRole::Murid], true),
            404,
        );
    }
    public function destroy(User $user): RedirectResponse
    {
        $this->ensureManageable($user);

        DB::transaction(function () use ($user) {
            DB::table('password_reset_tokens')
                ->where('email', $user->email)
                ->delete();

            DB::table('sessions')
                ->where('user_id', $user->id)
                ->delete();

            $user->delete();
        });

        return to_route('admin.users.index')
            ->with('success', 'Akun pengguna berhasil dihapus.');
    }
}
