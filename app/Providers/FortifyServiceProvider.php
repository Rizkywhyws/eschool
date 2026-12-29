<?php

namespace App\Providers;

use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\LogoutResponse;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse as LogoutResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->app->singleton(
            LogoutResponseContract::class,
            LogoutResponse::class,
        );

        Fortify::authenticateUsing(function (Request $request) {
            $user = User::query()
                ->where('email', Str::lower($request->input('email')))
                ->first();

            if (
                $user &&
                $user->is_active &&
                $user->activated_at !== null &&
                Hash::check($request->input('password'), $user->password)
            ) {
                return $user;
            }

            return null;
        });

        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);

        $this->configureViews();
        $this->configureRateLimiting();
    }

    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::confirmPasswordView(function (Request $request) {
            $intendedUrl = $request->session()->get('url.intended');
            $intendedPath = is_string($intendedUrl)
                ? parse_url($intendedUrl, PHP_URL_PATH)
                : null;

            $settingsTab = match ($intendedPath) {
                route('profile.edit', absolute: false) => 'profile',
                route('security.edit', absolute: false) => 'security',
                default => null,
            };

            return Inertia::render('auth/confirm-password', [
                'settingsTab' => $settingsTab,
            ]);
        });
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('login', function (Request $request) {
            $email = Str::transliterate(
                Str::lower((string) $request->input(Fortify::username()))
            );

            $response = $this->throttleResponse(Fortify::username());

            return [
                Limit::perMinute(5)
                    ->by('login:'.$email.'|'.$request->ip())
                    ->response($response),

                Limit::perMinute(60)
                    ->by('login-ip:'.$request->ip())
                    ->response($response),
            ];
        });

        RateLimiter::for('activation', function (Request $request) {
            $userCode = Str::upper((string) $request->input('user_code'));
            $response = $this->throttleResponse('activation_code');

            return [
                Limit::perMinute(5)
                    ->by('activation:'.$userCode.'|'.$request->ip())
                    ->response($response),

                Limit::perMinute(60)
                    ->by('activation-ip:'.$request->ip())
                    ->response($response),
            ];
        });

        RateLimiter::for('password-reset-link', function (Request $request) {
            $email = Str::transliterate(
                Str::lower((string) $request->input(Fortify::email()))
            );

            $response = $this->throttleResponse(Fortify::email());

            return [
                Limit::perMinute(5)
                    ->by('password-reset-link:'.$email.'|'.$request->ip())
                    ->response($response),

                Limit::perMinute(60)
                    ->by('password-reset-link-ip:'.$request->ip())
                    ->response($response),
            ];
        });

        RateLimiter::for('password-reset', function (Request $request) {
            $email = Str::transliterate(
                Str::lower((string) $request->input(Fortify::email()))
            );

            $response = $this->throttleResponse(Fortify::email());

            return [
                Limit::perMinute(10)
                    ->by('password-reset:'.$email.'|'.$request->ip())
                    ->response($response),

                Limit::perMinute(60)
                    ->by('password-reset-ip:'.$request->ip())
                    ->response($response),
            ];
        });
    }

    private function throttleResponse(string $field): \Closure
    {
        return function (Request $request, array $headers) use ($field) {
            $message = __('auth.throttle', [
                'seconds' => $headers['Retry-After'],
            ]);

            return $request->header('X-Inertia')
                ? back()->withErrors([$field => $message])
                : response($message, 429, $headers);
        };
    }
}
