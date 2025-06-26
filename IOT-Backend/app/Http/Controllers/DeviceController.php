<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\Device;
use App\Models\SensorData;
use Illuminate\Support\Str;
use Illuminate\Container\Attributes\Auth;

class DeviceController extends Controller
{
    public function store(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            Log::info("Unauthorized request. No user found.");
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        Log::info("User Authenticated: " . json_encode($user));

        // Validation
        $request->validate([
            'device_name' => 'required|string',
            'status' => 'required|string',
            'device_type' => 'required|string', // ✅ Validate device_type
        ]);

        $authKey = Str::uuid()->toString();

        // Create Device
        $device = Device::create([
            'device_name' => $request->device_name,
            'mqtt_topics' => $request->mqtt_topics ?? null, // default to null if not provided
            'auth_key' => $authKey,
            'status' => $request->status,
            'device_type' => $request->device_type, // ✅ Add device_type
            'user_id' => $user->id,
        ]);

        Log::info("Incoming Request:", $request->all());

        return response()->json([
            'message' => 'Device added successfully!',
            'auth_key' => $device->auth_key,
            'user_id' => $user->id,
            'mqtt_topics' => $device->mqtt_topics,
            'device_type' => $device->device_type, // Optional: return device_type in response
        ], 201);
    }


    public function index()
    {
        $user = auth()->user(); // Get the authenticated user

        $devices = Device::where('user_id', $user->id)->get(); // Only fetch devices belonging to this user

        return response()->json([
            'status' => true,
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




    public function getByDevice($device_id)
    {
        $data = SensorData::where('device_id', $device_id)->orderBy('created_at', 'desc')->get();

        if ($data->isEmpty()) {
            return response()->json(['message' => 'No sensor data found for this device.'], 404);
        }

        return response()->json($data);
    }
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
