<?php

use App\Http\Controllers\DeviceController;
use App\Http\Controllers\Users\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SensorDataController;
use App\Http\Controllers\Ctrl\CtrlController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Api\UserDeviceController;
// Public routes
// Route::post('/api/devices', [DeviceController::class, 'store']); 
// Route::get('/api/devices', [DeviceController::class, 'index']); 
// Route::middleware('auth:sanctum')->get('/api/devices', [DeviceController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/api/devices', [DeviceController::class, 'store']);
    Route::get('/api/devices/{id}', [DeviceController::class, 'show']);
    Route::get('/api/aqi/devices', [DeviceController::class, 'aqiDevices']);
    Route::get('/api/devices', [DeviceController::class, 'index']);
    Route::put('/api/devices/{id}', [DeviceController::class, 'update']);
    Route::delete('/api/devices/{id}', [DeviceController::class, 'destroy']);
});

Route::post('/api/register', [AuthController::class, 'register']);


Route::post('/api/login', [AuthController::class, 'login'])->name('login');

Route::post('/api/logout', [AuthController::class, 'logout'])->middleware('auth:api');
Route::middleware('auth:sanctum')->get('/api/sensor-data', [SensorDataController::class, 'index']);
Route::middleware('auth:sanctum')->get('/api/users', [UserDeviceController::class, 'index']);


Route::get('/api/sensor-data/{device_id}', [DeviceController::class, 'getByDevice']);

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/admin/devices', [AdminController::class, 'index']);
});
