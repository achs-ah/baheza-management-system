<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone_number',
        'password',
        'profile_photo_path',
        'is_active',
        'locale',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the URL to the user's profile photo.
     */
    public function getProfilePhotoUrlAttribute(): ?string
    {
        if ($this->profile_photo_path) {
            return Storage::disk('public')->url($this->profile_photo_path);
        }

        return null;
    }

    public function invitations()
    {
        return $this->hasMany(EmployeeInvitation::class);
    }

    public function latestInvitation()
    {
        return $this->hasOne(EmployeeInvitation::class)->latestOfMany();
    }

    public function assignments()
    {
        return $this->hasMany(EmployeeAssignment::class);
    }

    public function paymentsRecorded()
    {
        return $this->hasMany(Payment::class, 'receiver_id');
    }

    public function deposits()
    {
        return $this->hasMany(Deposit::class, 'receiver_id');
    }

    public function assignedVillages()
    {
        return $this->hasManyThrough(Village::class, EmployeeAssignment::class, 'user_id', 'id', 'id', 'village_id')
            ->where('employee_assignments.is_active', true);
    }
}
