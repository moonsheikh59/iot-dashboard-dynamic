<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SensorData extends Model


{

    public function device()
{
    return $this->belongsTo(Device::class, 'device_id');
}
    protected $fillable = [
        'device_id',
        'sensor_key',
        'sensor_value',
    ];
}
