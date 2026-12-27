<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActivationRateLimitTest extends TestCase
{
    use RefreshDatabase;

    private function payload(string $userCode): array
    {
        return [
            'user_code' => $userCode,
            'activation_code' => 'ABCDEFGH',
            'password' => 'ValidPassword123!',
            'password_confirmation' => 'ValidPassword123!',
        ];
    }

    private function submitAttempt(string $userCode, bool $inertia = false)
    {
        $request = $this->from('/activate');

        if ($inertia) {
            $request->withHeaders([
                'X-Inertia' => 'true',
            ]);
        }

        return $request->post(
            route('activation.store'),
            $this->payload($userCode),
        );
    }

    public function test_activation_is_limited_to_five_attempts_per_user_code_and_ip(): void
    {
        $userCode = 'STD1234567';

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->submitAttempt($userCode)
                ->assertRedirect('/activate')
                ->assertSessionHasErrors('activation_code');
        }

        $this->submitAttempt($userCode)
            ->assertTooManyRequests()
            ->assertHeader('Retry-After');
    }

    public function test_different_user_codes_have_separate_attempt_limits(): void
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->submitAttempt('STD1234567')
                ->assertSessionHasErrors('activation_code');
        }

        $this->submitAttempt('STD7654321')
            ->assertRedirect('/activate')
            ->assertSessionHasErrors('activation_code');
    }

    public function test_activation_is_limited_to_sixty_attempts_per_ip(): void
    {
        for ($attempt = 1; $attempt <= 60; $attempt++) {
            $userCode = sprintf('STD%07d', $attempt);

            $this->submitAttempt($userCode)
                ->assertRedirect('/activate')
                ->assertSessionHasErrors('activation_code');
        }

        // Percobaan ke-61 dari IP yang sama harus ditolak.
        $this->submitAttempt('STD9999999')
            ->assertTooManyRequests()
            ->assertHeader('Retry-After');
    }

    public function test_inertia_receives_activation_throttle_error(): void
    {
        $userCode = 'STD1234567';

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->submitAttempt($userCode, inertia: true)
                ->assertSessionHasErrors('activation_code');
        }

        $this->submitAttempt($userCode, inertia: true)
            ->assertRedirect('/activate')
            ->assertSessionHasErrors('activation_code');
    }
}
