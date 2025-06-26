<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SensorData;

class SensorDataController extends Controller
{
    public function index(Request $request)
    {
        // You can also filter by device/user here if needed
        $sensorData = SensorData::latest()->get();

        return response()->json($sensorData);
    }
}

