<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReceiverDebt extends Model
{
    use HasFactory;

    protected $fillable = [
        'receiver_id',
        'amount',
        'reason',
        'status',
        'cleared_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'cleared_at' => 'datetime',
    ];

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }
}
