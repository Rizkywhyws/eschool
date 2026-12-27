<?php

use App\Http\Middleware\ThrottleFortifyPasswordReset;
use Laravel\Fortify\Features;

return [
    'guard' => 'web',
    'passwords' => 'users',
    'username' => 'email',
    'email' => 'email',
    'lowercase_usernames' => true,
    'home' => '/dashboard',

    'redirects' => [
        'logout' => '/login',
    ],

    'prefix' => '',
    'domain' => null,
    'middleware' => [
        'web',
        ThrottleFortifyPasswordReset::class,
    ],

    'limiters' => [
        'login' => 'login',
    ],

    'views' => true,

    'features' => [
        Features::resetPasswords(),
    ],
];
