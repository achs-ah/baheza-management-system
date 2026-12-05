<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Collection extends Model
{
    use HasFactory;

    protected $fillable = [
        'village_id',
        'supervisor_id',
        'collection_date',
        'total_households',
        'collected_households',
        'status',
        'notes',
    ];

    protected $casts = [
        'collection_date' => 'date',
        'total_households' => 'integer',
        'collected_households' => 'integer',
    ];

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}
