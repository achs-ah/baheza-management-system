<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;

    protected $fillable = [
        'plate_number',
        'vehicle_type',
        'model',
        'driver_name',
        'status',
        'issue_description',
        'maintenance_cost',
    ];

    protected $casts = [
        'maintenance_cost' => 'decimal:2',
    ];
}
