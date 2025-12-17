<?php

namespace App\Console\Commands;

use App\Events\SensorDataReceived;
use App\Models\Device;
use App\Models\DeviceSensor;
use App\Models\SensorData;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use PhpMqtt\Client\ConnectionSettings;
use PhpMqtt\Client\MqttClient;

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

            $devices = Device::whereNotNull('mqtt_topics')
                ->where('mqtt_topics', '!=', '#')
                ->whereNotNull('auth_key')
                ->where('status', 'active')
                ->get();

            if ($devices->isEmpty()) {
                $this->warn("⚠️ No active devices found with MQTT topics and auth keys.");
                return;
            }

            $deviceIds = $devices->pluck('id');
            $allSensors = DeviceSensor::whereIn('device_id', $deviceIds)->get();

            $deviceSensorsMap = [];
            foreach ($allSensors as $sensor) {
                $deviceSensorsMap[$sensor->device_id][strtolower($sensor->name)] = $sensor->id;
            }
            $this->info("ℹ️  Loaded sensor configurations for " . $devices->count() . " devices.");
            
            // --- DEBUG: Print the loaded sensor map ---
            $this->info("--- Sensor Map ---");
            foreach($deviceSensorsMap as $deviceId => $sensors) {
                $this->info("Device ID: " . $deviceId . " has sensors: " . implode(', ', array_keys($sensors)));
            }
            $this->info("--------------------");
            // --- END DEBUG ---

            foreach ($devices as $device) {
                $fullTopic = rtrim($device->mqtt_topics, '/') . '/' . $device->auth_key;

                $mqtt->subscribe($fullTopic, function (string $topic, string $message) use ($device, $deviceSensorsMap) {
                    $this->info("📥 Message received on topic: $topic");

                    $data = json_decode($message, true);
                    if (!$data || !is_array($data)) {
                        Log::warning("❌ Invalid JSON from device: {$device->device_name}");
                        return;
                    }

                    $dataStored = false;
                    foreach ($data as $sensorName => $sensorValue) {
                        $lowercaseSensorName = strtolower($sensorName);

                        // --- DEBUG: Show what the listener is trying to do ---
                        $this->info("  - Processing sensor: '{$sensorName}' (checking for '{$lowercaseSensorName}')");
                        
                        if (!isset($deviceSensorsMap[$device->id][$lowercaseSensorName])) {
                            $this->warn("    - ❌ FAILED: Sensor '{$lowercaseSensorName}' not found in map for Device ID {$device->id}. Skipping.");
                            Log::warning("⚠️ Received data for unknown sensor '{$sensorName}' from device '{$device->device_name}'. Skipping.");
                            continue;
                        }
                        $this->info("    - ✅ SUCCESS: Found sensor '{$lowercaseSensorName}' in map.");
                        // --- END DEBUG ---

                        $deviceSensorId = $deviceSensorsMap[$device->id][$lowercaseSensorName];

                        SensorData::create([
                            'device_sensor_id' => $deviceSensorId,
                            'value' => ['value' => $sensorValue],
                            'timestamp' => now(),
                        ]);
                        $dataStored = true;
                    }

                    if ($dataStored) {
                        event(new SensorDataReceived($device->id, $data));
                        $this->info("✅ Data stored for: {$device->device_name}");
                    } else {
                        $this->warn("⚠️ No data was stored for device: {$device->device_name} from this message.");
                    }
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

