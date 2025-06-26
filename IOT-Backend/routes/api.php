<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DeviceController; // ✅ Corrected namespace

// Public routes
// Route::post('/devices', [DeviceController::class, 'store']); // ✅ Corrected Class Name
// Route::get('/devices', [DeviceController::class, 'index']); // ✅ Corrected Class Name
// Route::middleware('auth:sanctum')->group(function () {


// Route::get('/devices', [DeviceController::class, 'index']);
// Route::get('/aqi/devices/aqi', [DeviceController::class, 'aqiDevices']);
// Route::put('/devices/{id}', [DeviceController::class, 'update']);
// Route::delete('/devices/{id}', [DeviceController::class, 'destroy']);
// });

