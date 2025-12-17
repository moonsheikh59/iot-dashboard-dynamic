<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AlertRule extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'device_sensor_id',
        'legend_label',
        'duration_minutes',
        'is_active',
        'triggered_since',
        'last_notified_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_active' => 'boolean',
        'triggered_since' => 'datetime',
        'last_notified_at' => 'datetime',
    ];

    /**
     * Get the sensor that this alert rule belongs to.
     */
    public function sensor()
    {
        return $this->belongsTo(DeviceSensor::class, 'device_sensor_id');
    }
}