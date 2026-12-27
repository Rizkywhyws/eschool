<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class UserImportRateLimitTest extends TestCase
{
    use RefreshDatabase;

    private const TEST_IP = '127.0.0.1';

    public function test_import_requests_are_limited_per_admin_and_ip(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $this->actingAs($admin);
        $this->clearRateLimits([$admin]);

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $this->postPreview()->assertStatus(302);
        }

        $this->postPreview()->assertStatus(429);
    }

    public function test_import_requests_are_limited_per_ip_across_different_admins(): void
    {
        $admins = collect(range(1, 4))
            ->map(fn () => User::factory()->create([
                'role' => UserRole::Admin,
            ]));

        $this->clearRateLimits($admins->all());

        $attemptsPerAdmin = [8, 8, 7, 7];

        foreach ($admins as $index => $admin) {
            $this->actingAs($admin);

            for ($attempt = 0; $attempt < $attemptsPerAdmin[$index]; $attempt++) {
                $this->postPreview()->assertStatus(302);
            }
        }

        $this->actingAs($admins[3]);

        $this->postStore()->assertStatus(429);
    }

    public function test_preview_and_store_share_the_same_rate_limit_counter(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
        ]);

        $this->actingAs($admin);
        $this->clearRateLimits([$admin]);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postPreview()->assertStatus(302);
        }

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postStore()->assertStatus(302);
        }
        $this->postPreview()->assertStatus(429);
    }

    private function postPreview()
    {
        return $this->from('/admin/users')->post(
            '/admin/users/import/preview',
            ['role' => 'guru'],
        );
    }

    private function postStore()
    {
        return $this->from('/admin/users')->post(
            '/admin/users/import',
            ['role' => 'guru'],
        );
    }

    /**
     * @param  list<User>  $admins
     */
    private function clearRateLimits(array $admins): void
    {
        RateLimiter::clear('user-import-ip:'.self::TEST_IP);

        foreach ($admins as $admin) {
            RateLimiter::clear(
                'user-import:'.$admin->getAuthIdentifier().'|'.self::TEST_IP,
            );
        }
    }
}
