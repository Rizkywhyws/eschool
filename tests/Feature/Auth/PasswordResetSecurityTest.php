<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::resetPasswords());
});

test('password reset token can only be used once', function () {
    $user = User::factory()->create();

    $token = Password::broker()->createToken($user);

    $payload = [
        'token' => $token,
        'email' => $user->email,
        'password' => 'NewSecurePassword123!',
        'password_confirmation' => 'NewSecurePassword123!',
    ];

    $this->post(route('password.update'), $payload)
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('login'));

    $this->assertTrue(
        Hash::check('NewSecurePassword123!', $user->fresh()->password),
    );

    $this->post(route('password.update'), $payload)
        ->assertSessionHasErrors('email');
});

test('password reset makes sessions with the previous password hash unusable', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('profile.edit'))->assertOk();
    $oldPasswordHash = session('password_hash_web');
    $this->post(route('logout'))->assertRedirect(route('login'));

    $token = Password::broker()->createToken($user);

    $this->post(route('password.update'), [
        'token' => $token,
        'email' => $user->email,
        'password' => 'ResetPassword123!',
        'password_confirmation' => 'ResetPassword123!',
    ])->assertSessionHasNoErrors();

    $this->withSession(['password_hash_web' => $oldPasswordHash])
        ->actingAs($user->fresh())
        ->get(route('profile.edit'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

test('expired password reset token is rejected', function () {
    $user = User::factory()->create();

    $originalPassword = $user->getRawOriginal('password');

    $token = Password::broker()->createToken($user);

    $broker = config('auth.defaults.passwords');
    $table = config("auth.passwords.{$broker}.table");
    $expiration = config("auth.passwords.{$broker}.expire");

    DB::table($table)
        ->where('email', $user->email)
        ->update([
            'created_at' => now()->subMinutes($expiration + 1),
        ]);

    $this->post(route('password.update'), [
        'token' => $token,
        'email' => $user->email,
        'password' => 'NewSecurePassword123!',
        'password_confirmation' => 'NewSecurePassword123!',
    ])->assertSessionHasErrors('email');

    $this->assertSame(
        $originalPassword,
        $user->fresh()->getRawOriginal('password'),
    );
});

test('password reset token cannot be used with another email', function () {
    $firstUser = User::factory()->create();
    $secondUser = User::factory()->create();

    $originalFirstPassword = $firstUser->getRawOriginal('password');
    $originalSecondPassword = $secondUser->getRawOriginal('password');

    $token = Password::broker()->createToken($firstUser);

    $this->post(route('password.update'), [
        'token' => $token,
        'email' => $secondUser->email,
        'password' => 'AttackerPassword123!',
        'password_confirmation' => 'AttackerPassword123!',
    ])->assertSessionHasErrors('email');

    $this->assertSame(
        $originalFirstPassword,
        $firstUser->fresh()->getRawOriginal('password'),
    );

    $this->assertSame(
        $originalSecondPassword,
        $secondUser->fresh()->getRawOriginal('password'),
    );
});

test('invalid password reset token does not change existing password', function () {
    $user = User::factory()->create();

    $originalPassword = $user->getRawOriginal('password');

    $this->post(route('password.update'), [
        'token' => 'invalid-token',
        'email' => $user->email,
        'password' => 'NewSecurePassword123!',
        'password_confirmation' => 'NewSecurePassword123!',
    ])->assertSessionHasErrors('email');

    $this->assertSame(
        $originalPassword,
        $user->fresh()->getRawOriginal('password'),
    );
});

test('password reset stores password as a hash', function () {
    $user = User::factory()->create();

    $token = Password::broker()->createToken($user);
    $newPassword = 'NewSecurePassword123!';

    $this->post(route('password.update'), [
        'token' => $token,
        'email' => $user->email,
        'password' => $newPassword,
        'password_confirmation' => $newPassword,
    ])->assertSessionHasNoErrors()
        ->assertRedirect(route('login'));

    $storedPassword = $user->fresh()->getRawOriginal('password');

    expect($storedPassword)
        ->not->toBe($newPassword);

    $this->assertTrue(
        Hash::check($newPassword, $storedPassword),
    );
});
