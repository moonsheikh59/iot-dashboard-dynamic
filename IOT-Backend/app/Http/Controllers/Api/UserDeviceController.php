<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Log;
class UserDeviceController extends Controller
{
    public function index()
    {
        try {
            $users = User::with('devices')->get();
            return response()->json($users);
        } catch (\Exception $e) {
            Log::error('Error fetching users: '.$e->getMessage());
            return response()->json(['message' => 'Server Error'], 500);
        }
    }
}
