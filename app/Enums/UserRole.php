<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Guru = 'guru';
    case Murid = 'murid';

    public function dashboardRoute(): string
    {
        return match ($this) {
            self::Admin => 'admin.dashboard',
            self::Guru => 'teacher.dashboard',
            self::Murid => 'student.dashboard',
        };
    }
}
