<?php

use App\Http\Controllers\Api\Dashboard\DSensorDataController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\Users\AuthController;
use App\Http\Controllers\Api\Dashboard\Alert\AlertController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SensorDataController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Api\UserDeviceController;
use App\Http\Controllers\Api\Dashboard\DashboardController;
use App\Http\Controllers\Api\Dashboard\DeviceSensorController;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use App\Models\User;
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

     // Route to get a dashboard layout for a specific device
    Route::get('/api/dashboards/{device}', [DashboardController::class, 'show']);

    // Route to save/update a dashboard layout for a specific device
    Route::post('/api/dashboards/{device}', [DashboardController::class, 'store']);
      // NEW: main user dashboard
    Route::get('/api/user-dashboard', [DashboardController::class, 'showUser']);
    Route::post('/api/user-dashboard', [DashboardController::class, 'saveUser']);


    // Get the latest reading for every sensor on a specific device
    Route::get('/api/devices/{device}/latest-data', [DSensorDataController::class, 'latest']);
    // Get trend data for a specific sensor over a given period (12 or 24 hours)
    Route::get('/api/sensors/{deviceSensor}/trend/{hours}', [DSensorDataController::class, 'trend']);
    Route::get('/api/sensors/{deviceSensor}/all-data', [DSensorDataController::class, 'allData']);
   // --- NEW SUMMARY DATA ROUTE ---
    // Get the Min, Max, and Avg values for a sensor over a timeframe
    Route::get('/api/sensors/{deviceSensor}/summary', [DSensorDataController::class, 'summary']);
       
// --- ALERT RULES (Legend-Based) ---
        Route::get('/api/sensors/{sensor}/alerts', [AlertController::class, 'index']);
        Route::post('/api/sensors/{sensor}/alerts', [AlertController::class, 'store']);
        Route::delete('/api/alerts/{alert}', [AlertController::class, 'destroy']);
     
        Route::post('/api/sensors/{sensor}/settings', [DeviceSensorController::class, 'updateSettings']);
});

Route::post('/api/register', [AuthController::class, 'register']);


Route::post('/api/login', [AuthController::class, 'login'])->name('login');

Route::post('/api/logout', [AuthController::class, 'logout'])->middleware('auth:api');
Route::middleware('auth:sanctum')->get('/api/sensor-data', [SensorDataController::class, 'index']);
Route::middleware('auth:sanctum')->get('/api/users', [UserDeviceController::class, 'index']);

Route::get('/api/latest/{device_id}', [SensorDataController::class, 'latestAqi']);
Route::get('/api/trend-all/{device_id}', [SensorDataController::class, 'aqiTrendAll']);

Route::get('/trend-24h-raw/{device_id}', [SensorDataController::class, 'aqiTrend24hRaw']);
Route::get('/trend-7d-raw/{device_id}', [SensorDataController::class, 'aqiTrend7dRaw']);

Route::get('/api/breakdown/{device_id}', [SensorDataController::class, 'aqiBreakdown']);
Route::get('/api/pollutant-averages/{device_id}', [SensorDataController::class, 'pollutantAverages']);
Route::get('/api/data/{device_id}', [SensorDataController::class, 'dataTable']);
Route::get('/api/aqi-history/{device_id}/{aqi_key}', [SensorDataController::class, 'aqiPollutantHistory']);
Route::get('/api/sensor-data/{device_id}', [DeviceController::class, 'getByDevice']);

Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/admin/devices', [AdminController::class, 'index']);
});


// Email verification route (the link user clicks)
Route::get('/verify-email/{id}/{hash}', function (Request $request, $id, $hash) {
    $user = User::find($id);

    if (! $user) {
        abort(404, 'User not found.');
    }

    // check hash matches
    if (! hash_equals($hash, sha1($user->getEmailForVerification()))) {
        abort(403, 'Invalid verification link.');
    }

    if ($user->hasVerifiedEmail()) {
        return redirect(env('FRONTEND_URL') . '/?verified=1');
    }

    $user->markEmailAsVerified();

    return redirect(env('FRONTEND_URL') . '/?verified=1');
})->middleware(['signed'])->name('verification.verify');

// Resend verification email
Route::post('/email/verification-notification', function (Request $request) {
    $request->user()->sendEmailVerificationNotification();
    return response()->json(['message' => 'Verification link sent!']);
})->middleware(['auth:sanctum', 'throttle:6,1'])->name('verification.send');