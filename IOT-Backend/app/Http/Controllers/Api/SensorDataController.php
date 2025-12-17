<?php

namespace App\Http\Controllers\Api;
use Carbon\Carbon;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SensorData;
use Illuminate\Support\Facades\Config; // Use Config facade for timezone
class SensorDataController extends Controller
{
        // AQI keys
    private $AQI_KEYS = [
        'AQI_PM2.5',
        'AQI_PM10',
        'Sensor4_AQI_SO2',
        'Sensor3_AQI_CO',
        'Sensor2_AQI_NO2',
        'Sensor1_AQI_O3'
    ];

    public function index(Request $request)
    {
        // You can also filter by device/user here if needed
        $sensorData = SensorData::latest()->get();

        return response()->json($sensorData);
    }

        // 1. LATEST AQI VALUE & MAIN POLLUTANT
public function latestAqi($device_id)
{
    $latest = SensorData::where('device_id', $device_id)
        ->whereIn('sensor_key', $this->AQI_KEYS)
        ->orderBy('created_at', 'desc')
        ->limit(16)
        ->get();

    if ($latest->isEmpty()) {
        return response()->json(['message' => 'No AQI data found.'], 404);
    }

    $maxVal = 0;
    $maxKey = null;
    $maxTimestamp = null;

    foreach ($latest as $item) {
        $value = floatval($item->sensor_value);
        if ($value > $maxVal) {
            $maxVal = $value;
            $maxKey = $item->sensor_key;
            $maxTimestamp = $item->created_at; // already a Carbon instance
        }
    }

    // No timezone conversion — use as-is from DB
    $carbonTime = $maxTimestamp;

    $label = $this->aqiLabel($maxVal);

    return response()->json([
        'aqi'            => $maxVal,
        'main_pollutant' => $maxKey,
        'aqi_label'      => $label,
        'date'           => $carbonTime->format('Y-m-d'),
        'time'           => $carbonTime->format('h:i A'),
        'readable_date'  => $carbonTime->format('jS F'),
    ]);
}
     private function aqiLabel($aqi)
    {
        if ($aqi <= 50) return "Good";
        if ($aqi <= 100) return "Moderate";
        if ($aqi <= 150) return "Unhealthy (SG)";
        if ($aqi <= 200) return "Unhealthy";
        if ($aqi <= 300) return "Very Unhealthy";
        return "Hazardous";
    }

        // 2. AQI TREND (for chart)
// public function aqiTrendAll($device_id)
// {
//     $AQI_KEYS = [
//         'AQI_PM2.5',
//         'AQI_PM10',
//         'Sensor4_AQI_SO2',
//         'Sensor3_AQI_CO',
//         'Sensor2_AQI_NO2',
//         'Sensor1_AQI_O3'
//     ];

//     $rows = \App\Models\SensorData::where('device_id', $device_id)
//         ->whereIn('sensor_key', $AQI_KEYS)
//         ->orderBy('created_at', 'asc')
//         ->get();

//     if ($rows->isEmpty()) {
//         return response()->json(['message' => 'No data found'], 404);
//     }

//     $trend = [];
//     $groupSize = 16;
//     $rowArray = $rows->all();

//     $timezone = Config::get('app.timezone', 'Asia/Karachi'); // fallback to Karachi

//     for ($i = 0; $i < count($rowArray); $i += $groupSize) {
//         $group = array_slice($rowArray, $i, $groupSize);
//         $time = null;
//         $aqiVals = [];

//         foreach ($group as $item) {
//             if (!$time && $item->created_at) {
//                 $time = Carbon::createFromFormat('Y-m-d H:i:s', $item->created_at, 'UTC')
//                     ->setTimezone($timezone);
//             }
//             $aqiVals[$item->sensor_key] = floatval($item->sensor_value);
//         }

//         $maxAqi = 0;
//         foreach ($AQI_KEYS as $key) {
//             if (isset($aqiVals[$key]) && $aqiVals[$key] > $maxAqi) {
//                 $maxAqi = $aqiVals[$key];
//             }
//         }

//         if ($time) {
//             $trend[] = [
//                 'time' => $time->format('Y-m-d H:i:s'), // should now be in Asia/Karachi
//                 'aqi' => $maxAqi
//             ];
//         }
//     }

//     return response()->json($trend);
// }

public function aqiTrendAll(Request $request, $device_id)
{
    $AQI_KEYS = [
        'AQI_PM2.5',
        'AQI_PM10',
        'Sensor4_AQI_SO2',
        'Sensor3_AQI_CO',
        'Sensor2_AQI_NO2',
        'Sensor1_AQI_O3'
    ];

    // Build the query
    $query = \App\Models\SensorData::where('device_id', $device_id)
        ->whereIn('sensor_key', $AQI_KEYS);

    // Handle date range filtering if start and end parameters are provided
    if ($request->has('start') && $request->has('end')) {
        $startDate = $request->input('start');
        $endDate = $request->input('end');

        try {
            // Use Carbon::parse to handle both Z and +05:00 formats
          $startDateTime = Carbon::parse($startDate, 'Asia/Karachi');
          $endDateTime = Carbon::parse($endDate, 'Asia/Karachi');

            $query->whereBetween('created_at', [
                $startDateTime->format('Y-m-d H:i:s'),
                $endDateTime->format('Y-m-d H:i:s')
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Invalid date format'], 400);
        }
    }

    $rows = $query->orderBy('created_at', 'asc')->get();

    if ($rows->isEmpty()) {
        return response()->json(['message' => 'No data found'], 404);
    }

    $trend = [];
    $groupSize = 16;
    $rowArray = $rows->all();

    $timezone = Config::get('app.timezone', 'Asia/Karachi'); // fallback to Karachi

    for ($i = 0; $i < count($rowArray); $i += $groupSize) {
        $group = array_slice($rowArray, $i, $groupSize);
        $time = null;
        $aqiVals = [];

        foreach ($group as $item) {
            if (!$time && $item->created_at) {
                // FIX: Assuming created_at is already in Asia/Karachi, we parse it directly
                $time = Carbon::parse($item->created_at)->setTimezone($timezone);
            }
            $aqiVals[$item->sensor_key] = floatval($item->sensor_value);
        }

        $maxAqi = 0;
        foreach ($AQI_KEYS as $key) {
            if (isset($aqiVals[$key]) && $aqiVals[$key] > $maxAqi) {
                $maxAqi = $aqiVals[$key];
            }
        }

        if ($time) {
            $trend[] = [
                'time' => $time->format('Y-m-d H:i:s'), // now correctly showing local time
                'aqi' => $maxAqi
            ];
        }
    }

    return response()->json($trend);
}


// For 24h chart
public function aqiTrend24hRaw($device_id)
{
    $AQI_KEYS = [
        'AQI_PM2.5', 'AQI_PM10',
        'Sensor4_AQI_SO2', 'Sensor3_AQI_CO',
        'Sensor2_AQI_NO2', 'Sensor1_AQI_O3'
    ];

    $timezone = Config::get('app.timezone', 'Asia/Karachi');
    $end = Carbon::now($timezone);
    $start = $end->copy()->subHours(24);

    $rows = \App\Models\SensorData::where('device_id', $device_id)
        ->whereIn('sensor_key', $AQI_KEYS)
        ->whereBetween('created_at', [$start->copy()->setTimezone('UTC'), $end->copy()->setTimezone('UTC')])
        ->orderBy('created_at', 'asc')
        ->get();

    $trend = [];
    foreach ($rows as $row) {
        $dt = Carbon::createFromFormat('Y-m-d H:i:s', $row->created_at, 'UTC')->setTimezone($timezone);
        $trend[] = [
            'time' => $dt->format('Y-m-d H:i:s'),
            'aqi' => floatval($row->sensor_value)
        ];
    }
    return response()->json($trend);
}

// For 7d chart
public function aqiTrend7dRaw($device_id)
{
     $AQI_KEYS = [
        'AQI_PM2.5', 'AQI_PM10',
        'Sensor4_AQI_SO2', 'Sensor3_AQI_CO',
        'Sensor2_AQI_NO2', 'Sensor1_AQI_O3'
    ];

    $timezone = Config::get('app.timezone', 'Asia/Karachi');
    $end = Carbon::now($timezone)->endOfDay();
    $start = $end->copy()->subDays(6)->startOfDay();

    $rows = \App\Models\SensorData::where('device_id', $device_id)
        ->whereIn('sensor_key', $AQI_KEYS)
        ->whereBetween('created_at', [$start->copy()->setTimezone('UTC'), $end->copy()->setTimezone('UTC')])
        ->orderBy('created_at', 'asc')
        ->get();

    $trend = [];
    foreach ($rows as $row) {
        $dt = Carbon::createFromFormat('Y-m-d H:i:s', $row->created_at, 'UTC')->setTimezone($timezone);
        $trend[] = [
            'time' => $dt->format('Y-m-d H:i:s'),
            'aqi' => floatval($row->sensor_value)
        ];
    }
    return response()->json($trend);
}

     // 3. AIR QUALITY BREAKDOWN BY POLLUTANT (latest values)
   public function aqiBreakdown($device_id)
{
    // Define the AQI keys and their display names
    $aqiKeys = [
        'AQI_PM2.5' => 'PM2.5',
        'AQI_PM10' => 'PM10',
        'Sensor4_AQI_SO2' => 'SO₂',
        'Sensor3_AQI_CO' => 'CO',
        'Sensor2_AQI_NO2' => 'NO₂',
        'Sensor1_AQI_O3' => 'O₃'
    ];

    $breakdown = [];
    foreach ($aqiKeys as $dbKey => $displayName) {
        $latest = \App\Models\SensorData::where('device_id', $device_id)
            ->where('sensor_key', $dbKey)
            ->orderBy('created_at', 'desc')
            ->first();
        $breakdown[] = [
            'key' => $dbKey,
            'name' => $displayName,
            'value' => $latest ? floatval($latest->sensor_value) : null,
            'time' => $latest ? $latest->created_at : null
        ];
    }

    return response()->json($breakdown);
}

// 4. POLLUTANT AVERAGES (ALL DATA, NO FILTER)
public function pollutantAverages(Request $request, $device_id)
{
    $pollutants = [
        'PM2.5', 'PM10', 'Sensor1_Temperature', 'Sensor1_Concentration'
    ];

    // Get filters from request
    $startDate = $request->query('start_date');
    $endDate = $request->query('end_date');

    $averages = [];
    foreach ($pollutants as $pollutant) {
        $query = SensorData::where('device_id', $device_id)
            ->where('sensor_key', $pollutant);

        if ($startDate) $query->where('created_at', '>=', $startDate);
        if ($endDate) $query->where('created_at', '<=', $endDate);

        $avg = $query->avg('sensor_value');
        $count = $query->count();

        $averages[] = [
            'pollutant' => $pollutant,
            'avgValue' => round($avg, 2),
            'count' => $count,
        ];
    }

    return response()->json($averages);
}

        // 5. RAW DATA TABLE (optional, paginated)
// 5. RAW DATA TABLE (paginated, all data, optional pollutant)

public function dataTable(Request $request, $device_id)
{
    $pollutant = $request->query('pollutant', null);
    $page = max(1, intval($request->query('page', 1)));
    $pageSize = 20;

    $query = SensorData::where('device_id', $device_id);
    if ($pollutant) {
        $query->where('sensor_key', $pollutant);
    }

    $total = $query->count();
    $data = $query->orderBy('created_at', 'desc')
        ->skip(($page - 1) * $pageSize)
        ->take($pageSize)
        ->get();

    $formatted = $data->map(function ($item) {
        // Use the timestamp directly as stored in DB, just format it in AM/PM
        $createdAt = $item->created_at->format('Y-m-d h:i A');

        return [
            'id' => $item->id,
            'device_id' => $item->device_id,
            'sensor_key' => $item->sensor_key,
            'sensor_value' => $item->sensor_value,
            'created_at' => $createdAt,
        ];
    });

    return response()->json([
        'total' => $total,
        'page' => $page,
        'page_size' => $pageSize,
        'data' => $formatted,
    ]);
}

public function aqiPollutantHistory($device_id, $aqi_key)
{
    $allowedKeys = [
        'AQI_PM2.5', 'AQI_PM10', 'Sensor4_AQI_SO2',
        'Sensor3_AQI_CO', 'Sensor2_AQI_NO2', 'Sensor1_AQI_O3'
    ];

    if (!in_array($aqi_key, $allowedKeys)) {
        return response()->json(['error' => 'Invalid AQI key'], 400);
    }

    $rows = \App\Models\SensorData::where('device_id', $device_id)
        ->where('sensor_key', $aqi_key)
        ->orderBy('created_at', 'desc')
        ->get(['sensor_value', 'created_at']);

    $history = $rows->map(function ($item) {
        return [
            'value' => floatval($item->sensor_value),
            'time' => $item->created_at->format('Y-m-d h:i A'), // No timezone, just formatting
        ];
    });

    return response()->json($history);
}
}

