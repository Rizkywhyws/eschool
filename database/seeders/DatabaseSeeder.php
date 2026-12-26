<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        foreach (UserRole::cases() as $role) {
            $email = "{$role->value}@sisekolah.test";

            if (User::where('email', $email)->doesntExist()) {
                User::factory()->create([
                    'name' => 'Demo '.ucfirst($role->value),
                    'email' => $email,
                    'role' => $role,
                ]);
            }
        }
    }
}
