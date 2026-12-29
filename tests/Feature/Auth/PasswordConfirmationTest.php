<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('confirm password screen can be rendered', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('password.confirm'));

    $response->assertOk();

    $response->assertInertia(fn (Assert $page) => $page
        ->component('auth/confirm-password')
        ->where('settingsTab', null),
    );
});

test('confirm password screen keeps the security tab active and returns to security settings', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('security.edit'))
        ->assertRedirect(route('password.confirm'));

    $this->get(route('password.confirm'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-password')
            ->where('settingsTab', 'security'),
        );

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('security.edit'));
});

test('confirm password screen keeps the profile tab active when confirming account deletion', function () {
    $user = User::factory()->create();

    $this->from(route('profile.edit'))
        ->actingAs($user)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->get(route('password.confirm'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-password')
            ->where('settingsTab', 'profile'),
        );

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));
});

test('password confirmation requires authentication', function () {
    $response = $this->get(route('password.confirm'));

    $response->assertRedirect(route('login'));
});

test('deleting a profile requires password confirmation', function () {
    $user = User::factory()->create();

    $this->from(route('profile.edit'))
        ->actingAs($user)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    expect($user->fresh())->not->toBeNull();
});

test('incorrect password does not confirm or delete the profile', function () {
    $user = User::factory()->create();

    $this->from(route('profile.edit'))
        ->actingAs($user)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('password');

    expect(session('auth.password_confirmed_at'))->toBeNull();
    expect($user->fresh())->not->toBeNull();
});

test('correct password confirms and allows the protected profile deletion', function () {
    $user = User::factory()->create();

    $this->from(route('profile.edit'))
        ->actingAs($user)
        ->delete(route('profile.destroy'))
        ->assertRedirect(route('password.confirm'));

    $this->post(route('password.confirm.store'), [
        'password' => 'password',
    ])->assertRedirect(route('profile.edit'));

    $this->delete(route('profile.destroy'), [
        'password' => 'password',
    ])->assertRedirect(route('home'));

    expect($user->fresh())->toBeNull();
});
