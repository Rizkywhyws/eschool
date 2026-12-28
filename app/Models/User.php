<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

/**
 * @property UserRole $role
 * @property Carbon|null $activated_at
 * @property Carbon|null $email_verified_at
 */
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    use Notifiable;

    protected $attributes = [
        'role' => 'murid',
    ];

    protected static function booted(): void
    {
        static::creating(function (User $user) {
            $role = $user->role;

            $prefix = match ($role) {
                UserRole::Admin => 'ADM',
                UserRole::Guru => 'TCH',
                UserRole::Murid => 'STD',
            };

            do {
                $userCode = $prefix.random_int(1000000, 9999999);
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

    /** @return HasMany<SchoolClass, $this> */
    public function homeroomClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'homeroom_teacher_id');
    }

    /** @return BelongsToMany<SchoolClass, $this> */
    public function schoolClasses(): BelongsToMany
    {
        return $this->belongsToMany(
            SchoolClass::class,
            'class_members',
            'student_id',
            'school_class_id',
        )->withPivot([
            'academic_year_id',
            'status',
            'active_marker',
            'started_at',
            'ended_at',
        ])->withTimestamps();
    }

    /** @param Builder<User> $query */
    public function scopeManageable(Builder $query): void
    {
        $query->whereIn('role', [UserRole::Guru->value, UserRole::Murid->value]);
    }

    /** @param Builder<User> $query */
    public function scopeSearch(Builder $query, string $term): void
    {
        $like = "%{$term}%";

        $query->where(fn (Builder $query) => $query
            ->where('name', 'like', $like)
            ->orWhere('email', 'like', $like)
            ->orWhere('user_code', 'like', $like)
            ->orWhereHas('teacherProfile', fn (Builder $q) => $q->where('nip', 'like', $like))
            ->orWhereHas('studentProfile', fn (Builder $q) => $q
                ->where('nis', 'like', $like)
                ->orWhere('nisn', 'like', $like)));
    }

    /** @return HasOne<TeacherProfile, $this> */
    public function teacherProfile(): HasOne
    {
        return $this->hasOne(TeacherProfile::class);
    }

    /** @return HasOne<StudentProfile, $this> */
    public function studentProfile(): HasOne
    {
        return $this->hasOne(StudentProfile::class);
    }

    /** @return HasMany<TeacherAssignment, $this> */
    public function teacherAssignments(): HasMany
    {
        return $this->hasMany(TeacherAssignment::class, 'teacher_id');
    }

    /** @return HasMany<TaskSubmission, $this> */
    public function taskSubmissions(): HasMany
    {
        return $this->hasMany(TaskSubmission::class, 'student_id');
    }
}
