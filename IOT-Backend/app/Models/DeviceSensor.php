<?php

namespace App\Models;
use App\Models\Device; 
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DeviceSensor extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     * This is a security feature to protect your database.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'device_id',
        'name',
        'unit',
        'data_type',
        'min_value',
        'max_value',
        'legend_config',
    ];


  
    //  */
    protected $casts = [
        'legend_config' => 'array', // <-- THIS IS THE FIX
    ];

    /**
     * Get the device that this sensor belongs to.
     * Defines an inverse one-to-many relationship.
     */
    public function device(): BelongsTo
    {
        return $this->belongsTo(Device::class);
    }

    /**
     * Get all of the sensor data readings for this sensor.
     * Defines a one-to-many relationship.
     */
    public function sensorData(): HasMany
    {
        return $this->hasMany(SensorData::class);
    }

  public function alertRules()
    {
        return $this->hasMany(AlertRule::class, 'device_sensor_id');
    }
}