<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Deposit extends Model
{
    use HasFactory;

    protected $fillable = [
        'receiver_id',
        'village_id',
        'collection_id',
        'amount',
        'deposit_date',
        'deposit_method',
        'reference_number',
        'evidence_path',
        'status',
        'verified_by',
        'verified_at',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'verified_at' => 'datetime',
        'deposit_date' => 'date',
    ];

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function village(): BelongsTo { return $this->belongsTo(Village::class); }
    public function collection(): BelongsTo { return $this->belongsTo(Collection::class); }
}
