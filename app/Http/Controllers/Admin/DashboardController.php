<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('admin/dashboard', [
            'inactiveCount' => User::query()
                ->whereIn('role', ['guru', 'murid'])
                ->where('is_active', false)
                ->count(),
        ]);
    }
}
