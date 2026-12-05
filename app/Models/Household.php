<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Household extends Model
{
    use HasFactory;

    protected $fillable = [
        'house_code',
        'customer_name',
        'phone_number',
        'sector_id',
        'cell_id',
        'village_id',
        'monthly_fee',
        'status',
        'move_out_date',
        'replacement_occupant_name',
        'registered_by',
        'notes',
    ];

    protected $casts = [
        'monthly_fee' => 'decimal:2',
        'move_out_date' => 'date',
    ];

    public function sector(): BelongsTo
    {
        return $this->belongsTo(Sector::class);
    }

    public function cell(): BelongsTo
    {
        return $this->belongsTo(Cell::class);
    }

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function registeredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'registered_by');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function extraCharges(): HasMany
    {
        return $this->hasMany(ExtraCharge::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(HouseholdHistory::class);
    }
}
