<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Queue\SerializesModels;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class SensorDataReceived implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;

    public $device_id;
    public $sensorData;

    public function __construct($device_id, $sensorData)
    {
        $this->device_id = $device_id;
        $this->sensorData = $sensorData;
    }

    public function broadcastOn()
    {
        return new Channel('sensor-data'); // you can customize the channel
    }

    public function broadcastAs()
    {
        return 'SensorDataReceived';
    }
}