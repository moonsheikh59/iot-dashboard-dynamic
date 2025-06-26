<?php

namespace App\Console\Commands;
use PhpMqtt\Client\MqttClient;
use App\Events\SensorDataReceived;
use PhpMqtt\Client\ConnectionSettings;
use App\Models\Device;
use App\Models\SensorData;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ListenToMqtt extends Command
{
    protected $signature = 'app:listen-to-mqtt';
    protected $description = 'Listen to MQTT topics and process messages';

    public function handle()
    {
        try {
            $mqtt = new MqttClient('broker.hivemq.com', 1883);
            $connectionSettings = new ConnectionSettings();
            $mqtt->connect($connectionSettings);
    
            $this->info("✅ Connected to MQTT broker");
    
            // Fetch all devices with valid topic and auth_key
            $devices = Device::whereNotNull('mqtt_topics')
                ->where('mqtt_topics', '!=', '#')
                ->whereNotNull('auth_key')
                ->get();
    
            if ($devices->isEmpty()) {
                $this->warn("⚠️ No devices found with MQTT topics and auth keys.");
                return;
            }
    
            foreach ($devices as $device) {
                // Subscribe to topic + auth_key
                $fullTopic = rtrim($device->mqtt_topics, '/') . '/' . $device->auth_key;
    
                $mqtt->subscribe($fullTopic, function (string $topic, string $message) use ($device) {
                    $this->info("📥 Message received on topic: $topic");
    
                    $data = json_decode($message, true);
                    if (!$data || !is_array($data)) {
                        Log::warning("❌ Invalid JSON from device: {$device->device_name}");
                        return;
                    }
    
                    foreach ($data as $sensor => $value) {
                        SensorData::create([
                            'device_id' => $device->id,
                            'sensor_key' => $sensor,
                            'sensor_value' => $value,
                        ]);
                    }
    
                    event(new SensorDataReceived($device->id, $data));
                    $this->info("✅ Data stored for: {$device->device_name}");
                });
    
                $this->info("🔔 Subscribed to: $fullTopic for device: {$device->device_name}");
            }
    
            echo "🚀 Listener active... awaiting MQTT messages\n";
    
            $mqtt->loop(true);
        } catch (\Exception $e) {
            Log::error("❌ MQTT Error: " . $e->getMessage());
            echo "❌ MQTT Error: " . $e->getMessage() . "\n";
        }
    }

    
    
}