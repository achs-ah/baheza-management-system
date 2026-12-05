<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reconciliation extends Model
{
    use HasFactory;

    protected $fillable = [
        'accountant_id',
        'receiver_id',
        'reconciliation_date',
        'collected_cash',
        'collected_momo',
        'deposited_amount',
        'discrepancy_amount',
        'status',
        'notes',
    ];

    protected $casts = [
        'reconciliation_date' => 'date',
        'collected_cash' => 'decimal:2',
        'collected_momo' => 'decimal:2',
        'deposited_amount' => 'decimal:2',
        'discrepancy_amount' => 'decimal:2',
    ];

    public function accountant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'accountant_id');
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }
}
