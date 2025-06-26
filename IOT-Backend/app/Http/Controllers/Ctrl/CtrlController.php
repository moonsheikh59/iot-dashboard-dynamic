<?php

namespace App\Http\Controllers\Ctrl;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Device;
use PhpMqtt\Client\MqttClient;
use PhpMqtt\Client\ConnectionSettings;

class CtrlController extends Controller
{
    public function controlLed(Request $request)
    {
        $command = $request->input('command'); // "ON" or "OFF"
        $deviceId = $request->input('device_id'); // ID or other unique device reference

        // Fetch device from DB
        $device = Device::find($deviceId);

        if (!$device || !$device->auth_key) {
            return response()->json([
                'status' => 'error',
                'message' => 'Device not found or invalid auth_key'
            ], 404);
        }

        $authKey = $device->auth_key;
        $topic = "/devices/{$authKey}/led"; // Dynamically built topic

        // MQTT connection config
        $server = 'broker.hivemq.com';
        $port = 1883;
        $clientId = 'laravel_mqtt_' . rand();
        $cleanSession = true;

        // Create MQTT client
        $mqtt = new MqttClient($server, $port, $clientId);

        try {
            $connectionSettings = (new ConnectionSettings)->setKeepAliveInterval(60);

            // Connect and publish
            $mqtt->connect($connectionSettings, $cleanSession);
            $mqtt->publish($topic, $command, MqttClient::QOS_AT_MOST_ONCE);
            $mqtt->disconnect();

            return response()->json([
                'status' => 'success',
                'message' => "LED command '{$command}' sent to device {$deviceId}"
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'MQTT connection failed: ' . $e->getMessage()
            ], 500);
        }
    }
}
