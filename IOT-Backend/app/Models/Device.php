<?php

namespace App\Models; // <-- THIS IS THE FIX

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Device extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'device_name',
        'device_type',
        'location',
        'mode_of_communication',
        'auth_key',
        'mqtt_topics',
        'status',
        'latitude',
        'longitude',
    ];

    /**
     * Get the user that owns the device.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the sensors for the device.
     */
    public function sensors(): HasMany
    {
        return $this->hasMany(DeviceSensor::class);
    }
}