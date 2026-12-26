<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UserActivationCode;
use Inertia\Inertia;
use Inertia\Response;

class ActivationHistoryController extends Controller
{
    public function __invoke(): Response
    {
        $perPage = request()->integer('per_page');
        $codes = UserActivationCode::query()
            ->join('users', 'users.id', '=', 'user_activation_codes.user_id')
            ->select(['user_activation_codes.*', 'users.name', 'users.user_code'])
            ->latest('user_activation_codes.created_at')
            ->paginate(in_array($perPage, [10, 20, 30, 50, ], true) ? $perPage : 10)
            ->withQueryString()
            ->through(fn(UserActivationCode $code) => [
                'id' => $code->id,
                'name' => $code->name,
                'user_code' => $code->user_code,
                'created_at' => $code->created_at->format('d M Y H:i'),
                'expires_at' => $code->expires_at->format('d M Y H:i'),
                'status' => match (true) {
                    $code->used_at !== null => 'Sudah dipakai',
                    $code->expires_at->isPast() => 'Kedaluwarsa',
                    default => 'Belum dipakai',
                },
            ]);

        return Inertia::render('admin/activations', ['codes' => $codes]);
    }
}
