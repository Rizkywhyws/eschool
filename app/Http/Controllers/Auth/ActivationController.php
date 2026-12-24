<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserActivationCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ActivationController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('auth/activate');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_code' => [
                'required',
                'string',
                'regex:/^(TCH|STD)[0-9]{7}$/',
            ],
            'activation_code' => [
                'required',
                'string',
                'max:20',
                'regex:/^[A-Za-z0-9-]+$/',
            ],
            'password' => [
                'required',
                'confirmed',
                Password::min(8),
            ],
        ]);

        $userCode = strtoupper($validated['user_code']);
        $activationCode = strtoupper(
            str_replace('-', '', $validated['activation_code'])
        );

        $activated = DB::transaction(function () use (
            $userCode,
            $activationCode,
            $validated
        ) {
            $user = User::query()
                ->where('user_code', $userCode)
                ->lockForUpdate()
                ->first();

            if (!$user || !$user->is_active || $user->activated_at !== null) {
                return false;
            }

            $code = UserActivationCode::query()
                ->where('user_id', $user->id)
                ->whereNull('used_at')
                ->lockForUpdate()
                ->first();

            if (
                !$code ||
                $code->expires_at->isPast() ||
                !Hash::check($activationCode, $code->code_hash)
            ) {
                return false;
            }

            $user->forceFill([
                'password' => $validated['password'],
                'activated_at' => now(),
            ])->save();

            $code->forceFill([
                'used_at' => now(),
            ])->save();

            return true;
        });

        if (!$activated) {
            throw ValidationException::withMessages([
                'activation_code' => 'ID pengguna atau kode aktivasi tidak valid, sudah digunakan, atau kedaluwarsa.',
            ]);
        }

        return to_route('login')->with(
            'status',
            'Akun berhasil diaktivasi. Silakan login menggunakan email dan password baru.'
        );
    }
}
