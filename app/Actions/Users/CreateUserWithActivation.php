<?php

namespace App\Actions\Users;

use App\Enums\UserRole;
use App\Models\User;
use App\Models\UserActivationCode;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CreateUserWithActivation
{
    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    private const CODE_LENGTH = 8;

    private const CODE_LIFETIME_DAYS = 7;

    private const PENDING_PASSWORD_HASH_ROUNDS = 4;

    public function __construct(
        private SaveUserProfile $saveProfile,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     * @return array{
     *     name: string,
     *     role: string,
     *     user_code: string,
     *     activation_code: string,
     *     expires_at: string
     * }
     */
    public function handle(array $data): array
    {
        $passwordHash = $this->makePendingPasswordHash();
        $activation = $this->prepareActivation();

        return DB::transaction(
            fn () => $this->create($data, $passwordHash, $activation),
        );
    }

    /**
     * @param  array<array-key, array<string, mixed>>  $users
     * @return array<array-key, array{
     *     name: string,
     *     role: string,
     *     user_code: string,
     *     activation_code: string,
     *     expires_at: string
     * }>
     */
    public function handleMany(array $users): array
    {
        if ($users === []) {
            return [];
        }

        $startedAt = hrtime(true);

        $preparedUsers = array_map(
            fn (array $data) => [
                'data' => $data,
                'password_hash' => $this->makePendingPasswordHash(),
                'activation' => $this->prepareActivation(),
            ],
            $users,
        );

        $hashDuration = $this->elapsedMilliseconds($startedAt);
        $databaseStartedAt = hrtime(true);

        $cards = DB::transaction(fn () => array_map(
            fn (array $prepared) => $this->create(
                $prepared['data'],
                $prepared['password_hash'],
                $prepared['activation'],
            ),
            $preparedUsers,
        ));

        Log::info('User import performance', [
            'total_users' => count($users),
            'hashing_duration_ms' => $hashDuration,
            'database_duration_ms' => $this->elapsedMilliseconds($databaseStartedAt),
            'total_duration_ms' => $this->elapsedMilliseconds($startedAt),
        ]);

        return $cards;
    }

    /**
     * @return array{
     *     code: string,
     *     code_hash: string,
     *     expires_at: CarbonImmutable
     * }
     */
    private function prepareActivation(): array
    {
        $code = $this->generateCode();

        return [
            'code' => $code,
            'code_hash' => UserActivationCode::hashCode($code),
            'expires_at' => now()->addDays(self::CODE_LIFETIME_DAYS),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @param array{
     *     code: string,
     *     code_hash: string,
     *     expires_at: CarbonImmutable
     * } $activation
     * @return array{
     *     name: string,
     *     role: string,
     *     user_code: string,
     *     activation_code: string,
     *     expires_at: string
     * }
     */
    private function create(array $data, string $passwordHash, array $activation): array
    {
        $user = new User;

        $user->fill([
            'name' => $data['name'],
            'email' => $data['email'],
        ]);

        $user->forceFill([
            'role' => UserRole::from($data['role']),
            'password' => $passwordHash,
            'is_active' => true,
            'activated_at' => null,
        ])->save();

        $this->saveProfile->createForNewUser($user, $data);

        UserActivationCode::create([
            'user_id' => $user->id,
            'code_hash' => $activation['code_hash'],
            'expires_at' => $activation['expires_at'],
        ]);

        return $this->makeCard($user, $activation['code'], $activation['expires_at']);
    }

    /**
     * @return array{
     *     name: string,
     *     role: string,
     *     user_code: string,
     *     activation_code: string,
     *     expires_at: string
     * }
     */
    private function makeCard(User $user, string $code, DateTimeInterface $expiresAt): array
    {
        return [
            'name' => $user->name,
            'role' => $user->role->value,
            'user_code' => $user->user_code,
            'activation_code' => implode('-', str_split($code, self::CODE_LENGTH / 2)),
            'expires_at' => $expiresAt->format('d M Y H:i'),
        ];
    }

    private function makePendingPasswordHash(): string
    {
        return Hash::make(Str::random(64), ['rounds' => self::PENDING_PASSWORD_HASH_ROUNDS]);
    }

    private function generateCode(): string
    {
        $code = '';
        $lastIndex = strlen(self::ALPHABET) - 1;

        for ($i = 0; $i < self::CODE_LENGTH; $i++) {
            $code .= self::ALPHABET[random_int(0, $lastIndex)];
        }

        return $code;
    }

    private function elapsedMilliseconds(int $startedAt): float
    {
        return round((hrtime(true) - $startedAt) / 1e6, 2);
    }
}
