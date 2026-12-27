<?php

namespace Tests\Feature\Auth;

use App\Actions\Users\CreateUserWithActivation;
use App\Enums\UserRole;
use App\Models\User;
use App\Models\UserActivationCode;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ActivationSecurityTest extends TestCase
{
    use RefreshDatabase;

    private const ACTIVATION_CODE = 'ABCDEFGH';

    private const NEW_PASSWORD = 'NewSecurePassword123!';

    /**
     * @return array{User, UserActivationCode, string}
     */
    private function createPendingAccount(
        bool $isActive = true,
        ?CarbonImmutable $activatedAt = null,
        ?CarbonImmutable $expiresAt = null,
        ?CarbonImmutable $usedAt = null,
        string $plainCode = self::ACTIVATION_CODE,
    ): array {
        $user = User::factory()->create([
            'role' => UserRole::Guru,
            'is_active' => $isActive,
            'activated_at' => $activatedAt,
        ]);

        $activation = UserActivationCode::query()->create([
            'user_id' => $user->id,
            'code_hash' => UserActivationCode::hashCode($plainCode),
            'expires_at' => $expiresAt ?? now()->addDays(7),
            'used_at' => $usedAt,
        ]);

        return [$user, $activation, $plainCode];
    }

    private function submitActivation(
        User $user,
        string $code,
        string $password = self::NEW_PASSWORD,
    ) {
        return $this->from('/activate')->post(route('activation.store'), [
            'user_code' => $user->user_code,
            'activation_code' => $code,
            'password' => $password,
            'password_confirmation' => $password,
        ]);
    }

    public function test_valid_activation_code_activates_account(): void
    {
        [$user, $activation] = $this->createPendingAccount();

        $this->submitActivation($user, 'abcd-efgh')
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $user->refresh();
        $activation->refresh();

        $this->assertNotNull($user->activated_at);
        $this->assertTrue(
            Hash::check(self::NEW_PASSWORD, $user->password),
        );
        $this->assertNotNull($activation->used_at);
    }

    public function test_activation_code_cannot_be_used_twice(): void
    {
        [$user, $activation] = $this->createPendingAccount();

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertRedirect(route('login'));

        $activatedPassword = $user->fresh()->getRawOriginal('password');

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertSessionHasErrors('activation_code');

        $user->refresh();
        $activation->refresh();

        $this->assertSame(
            $activatedPassword,
            $user->getRawOriginal('password'),
        );

        $this->assertNotNull($activation->used_at);
    }

    public function test_expired_activation_code_is_rejected(): void
    {
        [$user, $activation] = $this->createPendingAccount(
            expiresAt: now()->subMinute(),
        );

        $originalPassword = $user->getRawOriginal('password');

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($user->fresh()->activated_at);

        $this->assertSame(
            $originalPassword,
            $user->fresh()->getRawOriginal('password'),
        );

        $this->assertNull($activation->fresh()->used_at);
    }

    public function test_incorrect_activation_code_does_not_activate_account(): void
    {
        [$user, $activation] = $this->createPendingAccount();

        $originalPassword = $user->getRawOriginal('password');

        $this->submitActivation($user, 'ZZZZ-ZZZZ')
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($user->fresh()->activated_at);

        $this->assertSame(
            $originalPassword,
            $user->fresh()->getRawOriginal('password'),
        );

        $this->assertNull($activation->fresh()->used_at);
    }

    public function test_already_used_activation_code_is_rejected(): void
    {
        [$user] = $this->createPendingAccount(
            usedAt: now()->subMinute(),
        );

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($user->fresh()->activated_at);
    }

    public function test_inactive_account_cannot_be_activated(): void
    {
        [$user, $activation] = $this->createPendingAccount(
            isActive: false,
        );

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($user->fresh()->activated_at);
        $this->assertNull($activation->fresh()->used_at);
    }

    public function test_already_activated_account_cannot_use_activation_code_again(): void
    {
        [$user, $activation] = $this->createPendingAccount(
            activatedAt: now()->subDay(),
        );

        $originalPassword = $user->getRawOriginal('password');

        $this->submitActivation($user, self::ACTIVATION_CODE)
            ->assertSessionHasErrors('activation_code');

        $this->assertSame(
            $originalPassword,
            $user->fresh()->getRawOriginal('password'),
        );

        $this->assertNull($activation->fresh()->used_at);
    }

    public function test_activation_code_cannot_be_used_for_another_user(): void
    {
        [$firstUser, $firstActivation] = $this->createPendingAccount(
            plainCode: 'ABCDEFGH',
        );

        [$secondUser, $secondActivation, $secondCode] = $this->createPendingAccount(
            plainCode: 'JKLMNPQR',
        );

        $originalPassword = $firstUser->getRawOriginal('password');

        // Gunakan kode akun kedua untuk mencoba mengaktifkan akun pertama.
        $this->submitActivation($firstUser, $secondCode)
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($firstUser->fresh()->activated_at);
        $this->assertNull($secondUser->fresh()->activated_at);

        $this->assertSame(
            $originalPassword,
            $firstUser->fresh()->getRawOriginal('password'),
        );

        $this->assertNull($firstActivation->fresh()->used_at);
        $this->assertNull($secondActivation->fresh()->used_at);
    }

    public function test_activation_code_is_stored_as_hmac_hash_not_plaintext(): void
    {
        $card = app(CreateUserWithActivation::class)->handle([
            'name' => 'Guru Pengujian',
            'email' => 'guru.activation@example.test',
            'role' => UserRole::Guru->value,
            'nip' => '123456789012345678',
        ]);

        $user = User::query()
            ->where('email', 'guru.activation@example.test')
            ->firstOrFail();

        $activation = UserActivationCode::query()
            ->where('user_id', $user->id)
            ->firstOrFail();

        $plainCode = str_replace('-', '', $card['activation_code']);

        $this->assertNotSame($plainCode, $activation->code_hash);

        $this->assertSame(
            UserActivationCode::hashCode($plainCode),
            $activation->code_hash,
        );
    }

    public function test_malformed_activation_code_is_rejected(): void
    {
        [$user, $activation] = $this->createPendingAccount();

        $this->submitActivation($user, '<script>alert(1)</script>')
            ->assertSessionHasErrors('activation_code');

        $this->assertNull($user->fresh()->activated_at);
        $this->assertNull($activation->fresh()->used_at);
    }
}
