<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasOne;


#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected static function booted(): void
    {
        static::creating(function (User $user) {
            $role = $user->role ?? UserRole::Murid;

            $prefix = match ($role) {
                UserRole::Admin => 'ADM',
                UserRole::Guru => 'TCH',
                UserRole::Murid => 'STD',
            };

            do {
                $userCode = $prefix . random_int(1000000, 9999999);
            } while (static::query()->where('user_code', $userCode)->exists());

            $user->user_code = $userCode;
        });
    }

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'activated_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'is_active' => 'boolean',
        ];
    }

    public function homeroomClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'homeroom_teacher_id');
    }

    public function schoolClasses(): BelongsToMany
    {
        return $this->belongsToMany(SchoolClass::class, 'class_student', 'student_id', 'school_class_id')
            ->withPivot('academic_year')
            ->withTimestamps();
    }

    public function scopeManageable(Builder $query): void
    {
        $query->whereIn('role', [UserRole::Guru->value, UserRole::Murid->value]);
    }

    public function scopeSearch(Builder $query, string $term): void
    {
        $like = "%{$term}%";

        $query->where(fn(Builder $query) => $query
            ->where('name', 'like', $like)
            ->orWhere('email', 'like', $like)
            ->orWhere('user_code', 'like', $like)
            ->orWhereHas('teacherProfile', fn(Builder $q) => $q->where('nip', 'like', $like))
            ->orWhereHas('studentProfile', fn(Builder $q) => $q
                ->where('nis', 'like', $like)
                ->orWhere('nisn', 'like', $like)));
    }

    public function teacherProfile(): HasOne
    {
        return $this->hasOne(TeacherProfile::class);
    }

    public function studentProfile(): HasOne
    {
        return $this->hasOne(StudentProfile::class);
    }
    public function teacherAssignments(): HasMany
    {
        return $this->hasMany(TeacherAssignment::class, 'teacher_id');
    }
}
