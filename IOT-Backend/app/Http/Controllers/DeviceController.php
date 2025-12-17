<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\Device;
use App\Models\SensorData;
use Illuminate\Support\Str;
use Illuminate\Container\Attributes\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
class DeviceController extends Controller
{
       public function store(Request $request)
    {
        // --- EXPLICIT AUTHENTICATION CHECK (As requested) ---
        $user = auth()->user();
        if (!$user) {
            // Note: This code will likely never be reached because of the 'auth:sanctum' middleware.
            Log::info("Unauthorized attempt to create a device.");
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        // --- END OF CHECK ---

        // --- 1. VALIDATION ---
        $validator = Validator::make($request->all(), [
            'device.name' => 'required|string|max:255',
            'device.location' => 'required|string|max:255',
            'device.communicationMode' => 'required|string',
            'device.mqttTopic' => 'nullable|string',
            'device.authKey' => 'required|string|unique:devices,auth_key',
            'device.status' => 'required|in:Active,Inactive',
            'sensors' => 'required|array|min:1',
            'sensors.*.name' => 'required|string|max:255',
            'sensors.*.unit' => 'nullable|string',
            'sensors.*.dataType' => 'required|in:Number,String,Boolean',
            'sensors.*.min' => 'nullable|numeric',
            'sensors.*.max' => 'nullable|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $validatedData = $validator->validated();

        // --- 2. DATABASE TRANSACTION ---
        try {
            $device = DB::transaction(function () use ($validatedData, $user) {
                // --- 3. CREATE THE DEVICE ---
                $newDevice = Device::create([
                    'user_id' => $user->id, // Use the $user variable we defined above
                    'device_name' => $validatedData['device']['name'],
                    'location' => $validatedData['device']['location'],
                    'mode_of_communication' => $validatedData['device']['communicationMode'],
                    'mqtt_topics' => $validatedData['device']['mqttTopic'] ?? null,
                    'auth_key' => $validatedData['device']['authKey'],
                    'status' => strtolower($validatedData['device']['status']),
                ]);

                // --- 4. CREATE THE SENSORS ---
                foreach ($validatedData['sensors'] as $sensorData) {
                    $newDevice->sensors()->create([
                        'name' => $sensorData['name'],
                        'unit' => $sensorData['unit'] ?? null,
                        'data_type' => strtolower($sensorData['dataType']) === 'number' ? 'float' : strtolower($sensorData['dataType']),
                        'min_value' => $sensorData['min'] ?? null,
                        'max_value' => $sensorData['max'] ?? null,
                    ]);
                }

                return $newDevice;
            });

            // --- 5. RETURN SUCCESS RESPONSE ---
            return response()->json($device->load('sensors'), 201);

        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to create device.', 'error' => $e->getMessage()], 500);
        }
    }


    public function index()
    {
        // --- THIS IS THE FIX ---
        // We use with('sensors') to eager load the relationship.
        // This ensures the 'sensors' array is included in the API response.
        $devices = auth()->user()->devices()->with('sensors')->get();

        return response()->json([
            'devices' => $devices
        ]);
    }

    public function aqiDevices()
    {
        $user = auth()->user(); // Get the authenticated user

        $devices = Device::where('user_id', $user->id)
            ->where('device_type', 'AQI')
            ->get(['id', 'device_name']); // Only fetch id and name

        return response()->json([
            'status' => true,
            'devices' => $devices
        ]);
    }




//   public function getByDevice($device_id)
// {
//     // First, confirm the device exists
//     $device = Device::find($device_id);
//     if (!$device) {
//         return response()->json(['message' => 'Device not found.'], 404);
//     }

//     // Get an array of all sensor IDs that belong to this device
//     $sensorIds = $device->sensors()->pluck('id');

//     // Now, fetch all SensorData records where the device_sensor_id is in that array
//     $data = SensorData::whereIn('device_sensor_id', $sensorIds)
//         ->orderBy('timestamp', 'desc') // It's better to order by the reading's timestamp
//         ->limit(50000)
//         ->get();

//     if ($data->isEmpty()) {
//         return response()->json(['message' => 'No sensor data found for this device.'], 404);
//     }

//     return response()->json($data);
// }
    public function show($id)
    {
        $device = Device::find($id);

        if (!$device) {
            return response()->json(['message' => 'Device not found'], 404);
        }

        return response()->json([
            'message' => 'Device retrieved successfully',
            'device' => $device
        ], 200);
    }


    public function showSensorData($id)
    {
        $device = Device::with('sensorData')->findOrFail($id);
        return response()->json([
            'device' => $device->device_name,
            'sensors' => $device->sensorData
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'device_name' => 'required|string|max:255',
            'auth_key' => 'required|string|max:255|unique:devices,auth_key,' . $id,
            'mqtt_topics' => 'required|string|max:255',
        ]);

        $device = Device::find($id);

        if (!$device) {
            return response()->json(['message' => 'Device not found'], 404);
        }

        $device->update([
            'device_name' => $request->device_name,
            'auth_key' => $request->auth_key,
            'mqtt_topics' => $request->mqtt_topics,
        ]);

        return response()->json(['message' => 'Device updated successfully', 'device' => $device], 200);
    }
    public function destroy($id)
    {
        $device = Device::find($id);

        if (!$device) {
            return response()->json(['message' => 'Device not found'], 404);
        }

        $device->delete();

        return response()->json(['message' => 'Device deleted successfully'], 200);
    }
}
