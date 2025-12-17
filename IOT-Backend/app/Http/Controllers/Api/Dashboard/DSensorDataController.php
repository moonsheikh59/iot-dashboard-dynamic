<?php

namespace App\Http\Controllers\Api\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\DeviceSensor;
use App\Models\SensorData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DSensorDataController extends Controller
{
      /**
     * Get the most recent sensor reading for each sensor on a given device.
     */
    public function latest(Device $device)
    {
        // Security check: ensure the device belongs to the authenticated user
        if ($device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $sensorIds = $device->sensors()->pluck('id');

        // This is an efficient way to get the latest row for each sensor
        // using a subquery, without having to loop.
        $latestData = SensorData::whereIn('id', function ($query) use ($sensorIds) {
            $query->select(DB::raw('max(id)'))
                ->from('sensor_data')
                ->whereIn('device_sensor_id', $sensorIds)
                ->groupBy('device_sensor_id');
        })->get()->keyBy('device_sensor_id'); // keyBy makes it easy to look up by sensor ID

        return response()->json($latestData);
    }

    /**
     * Get historical trend data for a specific sensor.
     */
    public function trend(DeviceSensor $deviceSensor, $hours = 12)
    {
        // Security check: ensure the sensor belongs to a device owned by the user
        if ($deviceSensor->device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Validate that hours is a sane value
        if (!in_array($hours, [1, 6, 12, 24])) {
            $hours = 12; // Default to 12 if an invalid value is provided
        }

        $startTime = now()->subHours($hours);

        $trendData = SensorData::where('device_sensor_id', $deviceSensor->id)
            ->where('timestamp', '>=', $startTime)
            ->orderBy('timestamp', 'asc')
            ->get(['value', 'timestamp']);

        return response()->json($trendData);
    }
        public function allData(DeviceSensor $deviceSensor)
    {
        // Security check
        if ($deviceSensor->device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Fetch paginated data, ordering by the newest records first.
        $paginatedData = SensorData::where('device_sensor_id', $deviceSensor->id)
            ->orderBy('timestamp', 'desc')
            ->paginate(10); // You can change '10' to any number of items per page

        return response()->json($paginatedData);
    }


     public function summary(Request $request, DeviceSensor $deviceSensor)
    {
        // Security check: Ensure the sensor belongs to the authenticated user's device
        if ($deviceSensor->device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Validate the timeframe from the request query parameter
        $request->validate(['timeframe' => 'sometimes|integer|in:12,24,168']); // 168 hours = 7 days
        $hours = $request->input('timeframe', 24); // Default to 24 hours
        $startDate = now()->subHours($hours);

        // Perform the aggregate query using database functions for efficiency
        $summary = SensorData::where('device_sensor_id', $deviceSensor->id)
            ->where('timestamp', '>=', $startDate)
            ->select(
                DB::raw('MIN(CAST(JSON_EXTRACT(value, "$.value") AS DECIMAL(10, 2))) as min_value'),
                DB::raw('MAX(CAST(JSON_EXTRACT(value, "$.value") AS DECIMAL(10, 2))) as max_value'),
                DB::raw('AVG(CAST(JSON_EXTRACT(value, "$.value") AS DECIMAL(10, 2))) as avg_value')
            )->first();

        // Return the calculated summary
        return response()->json([
            'min' => $summary->min_value,
            'max' => $summary->max_value,
            'avg' => $summary->avg_value,
            'timeframe_hours' => $hours
        ]);
    }
}
