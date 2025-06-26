<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Device extends Model
{
    protected $fillable = [
        'user_id',
        'device_name',
        'auth_key',
        'mqtt_topics',
        'device_type',
        'status',
    ];
    
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function sensorData()
{
    return $this->hasMany(SensorData::class);
}

}
