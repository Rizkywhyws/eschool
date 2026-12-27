<?php

namespace App\Providers;

use App\Http\Responses\LoginResponse;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->app->singleton(LoginResponseContract::class, LoginResponse::class);
        $this->app->singleton(TwoFactorLoginResponseContract::class, LoginResponse::class);

        $this->configureDefaults();
        $this->configureRateLimiting();
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('user-import', function (Request $request) {
            $userId = $request->user()?->getAuthIdentifier() ?? 'unknown';

            $response = function (Request $request, array $headers) {
                $message = __('auth.throttle', [
                    'seconds' => $headers['Retry-After'],
                ]);

                return $request->header('X-Inertia')
                    ? back()->withErrors(['file' => $message])
                    : response($message, 429, $headers);
            };

            return [
                Limit::perMinute(10)
                    ->by('user-import:'.$userId.'|'.$request->ip())
                    ->response($response),

                Limit::perMinute(30)
                    ->by('user-import-ip:'.$request->ip())
                    ->response($response),
            ];
        });
    }
}
