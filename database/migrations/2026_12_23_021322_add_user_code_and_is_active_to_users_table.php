<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('user_code', 10)->nullable()->unique()->after('id');
            $table->boolean('is_active')->default(true)->after('role');
        });

        DB::table('users')->orderBy('id')->get(['id', 'role'])->each(function ($user) {
            $prefix = match ($user->role) {
                'admin' => 'ADM',
                'guru' => 'TCH',
                'murid' => 'STD',
                default => throw new RuntimeException('Role pengguna tidak valid.'),
            };

            do {
                $userCode = $prefix.random_int(1000000, 9999999);
            } while (DB::table('users')->where('user_code', $userCode)->exists());

            DB::table('users')
                ->where('id', $user->id)
                ->update(['user_code' => $userCode]);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('user_code', 10)->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['user_code']);
            $table->dropColumn(['user_code', 'is_active']);
        });
    }
};
