<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;


class SensorData extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     * This is the crucial fix.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'device_sensor_id',
        'value',
        'timestamp',
    ];

    /**
     * The attributes that should be cast.
     * This tells Laravel to automatically handle the JSON 'value' column.
     *
     * @var array
     */
    protected $casts = [
        'value' => 'array',
        'timestamp' => 'datetime',
    ];

    /**
     * Get the device sensor that this data point belongs to.
     */
    public function deviceSensor(): BelongsTo
    {
        return $this->belongsTo(DeviceSensor::class);
    }
}

