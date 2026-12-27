
<?php

use App\Models\User;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::resetPasswords());
});

test('password reset link requests are rate limited per email and IP', function () {
    Notification::fake();

    $user = User::factory()->create();
    $email = Str::transliterate(Str::lower($user->email));

    RateLimiter::clear("password-reset-link:{$email}|127.0.0.1");
    RateLimiter::clear('password-reset-link-ip:127.0.0.1');

    for ($attempt = 0; $attempt < 5; $attempt++) {
        $this->post(route('password.email'), [
            'email' => $user->email,
        ]);
    }

    $this->post(route('password.email'), [
        'email' => $user->email,
    ])->assertStatus(429);
});

test('password reset attempts are rate limited per email and IP', function () {
    $user = User::factory()->create();
    $email = Str::transliterate(Str::lower($user->email));

    RateLimiter::clear("password-reset:{$email}|127.0.0.1");
    RateLimiter::clear('password-reset-ip:127.0.0.1');

    for ($attempt = 0; $attempt < 10; $attempt++) {
        $this->post(route('password.update'), [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'StrongPassword123!',
            'password_confirmation' => 'StrongPassword123!',
        ]);
    }

    $this->post(route('password.update'), [
        'token' => 'invalid-token',
        'email' => $user->email,
        'password' => 'StrongPassword123!',
        'password_confirmation' => 'StrongPassword123!',
    ])->assertStatus(429);
});
test('password reset link requests are rate limited per IP', function () {
    Notification::fake();

    RateLimiter::clear('password-reset-link-ip:127.0.0.1');

    for ($attempt = 0; $attempt < 60; $attempt++) {
        $this->post(route('password.email'), [
            'email' => Str::uuid().'@example.com',
        ]);
    }

    $this->post(route('password.email'), [
        'email' => Str::uuid().'@example.com',
    ])->assertStatus(429);
});

test('password reset attempts are rate limited per IP', function () {
    RateLimiter::clear('password-reset-ip:127.0.0.1');

    for ($attempt = 0; $attempt < 60; $attempt++) {
        $this->post(route('password.update'), [
            'token' => 'invalid-token',
            'email' => Str::uuid().'@example.com',
            'password' => 'StrongPassword123!',
            'password_confirmation' => 'StrongPassword123!',
        ]);
    }

    $this->post(route('password.update'), [
        'token' => 'invalid-token',
        'email' => Str::uuid().'@example.com',
        'password' => 'StrongPassword123!',
        'password_confirmation' => 'StrongPassword123!',
    ])->assertStatus(429);
});
