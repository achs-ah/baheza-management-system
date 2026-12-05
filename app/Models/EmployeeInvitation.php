<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class EmployeeInvitation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'email',
        'role',
        'token_hash',
        'invited_by',
        'status',
        'expires_at',
        'accepted_at',
        'cancelled_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'accepted_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    /**
     * Determine if invitation is expired.
     */
    public function isExpired(): bool
    {
        return $this->status === 'expired' || ($this->status === 'pending' && now()->isAfter($this->expires_at));
    }

    /**
     * Determine if invitation is currently valid and acceptable.
     */
    public function isValid(): bool
    {
        return $this->status === 'pending' && ! $this->isExpired();
    }

    /**
     * Cancel this invitation.
     */
    public function cancel(): bool
    {
        return $this->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);
    }

    /**
     * Create a new secure single-use invitation.
     *
     * @return array{invitation: self, plain_token: string}
     */
    public static function createInvitation(User $user, string $role, ?User $inviter = null, int $hoursValid = 24): array
    {
        // Invalidate any previously pending invitations for this user
        self::where('user_id', $user->id)
            ->where('status', 'pending')
            ->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
            ]);

        $plainToken = Str::random(64);
        $tokenHash = hash('sha256', $plainToken);

        $invitation = self::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'role' => $role,
            'token_hash' => $tokenHash,
            'invited_by' => $inviter?->id,
            'status' => 'pending',
            'expires_at' => now()->addHours($hoursValid),
        ]);

        return [
            'invitation' => $invitation,
            'plain_token' => $plainToken,
        ];
    }

    /**
     * Find a pending invitation matching the plain token.
     */
    public static function findByToken(string $plainToken): ?self
    {
        $tokenHash = hash('sha256', $plainToken);

        $invitation = self::with(['user', 'inviter'])->where('token_hash', $tokenHash)->first();

        if ($invitation && $invitation->status === 'pending' && $invitation->isExpired()) {
            $invitation->update(['status' => 'expired']);
        }

        return $invitation;
    }
}
