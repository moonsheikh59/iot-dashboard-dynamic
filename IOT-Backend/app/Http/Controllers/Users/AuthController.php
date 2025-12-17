<?php

namespace App\Http\Controllers\Users;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Http\Controllers\Controller;
use Illuminate\Container\Attributes\Log;
class AuthController extends Controller
{
public function register(Request $request)
{
    // --- 1. VALIDATION UPDATED ---
    $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'number' => 'required|string|unique:users,number', // Added validation for number
        'address' => 'required|string|max:255',          // Added validation for address       // Added validation for status
        'password' => 'required|min:6|confirmed'
    ]);

    // --- 2. USER CREATION UPDATED ---
    $user = User::create([
        'name' => $request->name,
        'email' => $request->email,
        'number' => $request->number,     // Added number field
        'address' => $request->address,   // Added address field
        'status' => 0, // <-- SET THE DEFAULT VALUE HERE    // Added status field
        'password' => Hash::make($request->password)
        // 'userType' will automatically be set to 'user' by the database default
    ]);
 
    $user->sendEmailVerificationNotification();

    return response()->json([
        'message' => 'User registered successfully. Please check your email for verification.'
    ], 201);
}

  public function login(Request $request)
{
    if (!Auth::attempt($request->only('email', 'password'))) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    $user = Auth::user();

    if (!$user->hasVerifiedEmail()) {
        return response()->json(['message' => 'Please verify your email before logging in.'], 403);
    }

    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json(['message' => 'Login successful', 'user' => $user, 'token' => $token]);
}
    

    public function logout()
    {
        Auth::logout();
        return response()->json(['message' => 'User logged out successfully']);
    }
}