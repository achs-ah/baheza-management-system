<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerReport extends Model
{
    protected $fillable = ['household_id', 'reported_by', 'type', 'description', 'details', 'status', 'reviewed_by', 'reviewed_at'];
    protected $casts = ['details' => 'array', 'reviewed_at' => 'datetime'];
    public function household() { return $this->belongsTo(Household::class); }
    public function reporter() { return $this->belongsTo(User::class, 'reported_by'); }
}
