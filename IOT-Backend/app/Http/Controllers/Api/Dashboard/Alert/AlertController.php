<?php

namespace App\Http\Controllers\Api\Dashboard\Alert;

use App\Http\Controllers\Controller;
use App\Models\AlertRule;
use App\Models\DeviceSensor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class AlertController extends Controller
{
    use AuthorizesRequests; 

    /**
     * Get all alert rules for a specific sensor.
     */
    public function index(DeviceSensor $sensor)
    {
        // Check if user owns the device
        $this->authorize('view', $sensor->device);
        
        return $sensor->alertRules;
    }

    /**
     * Create a new alert rule for a specific sensor.
     */
    public function store(Request $request, DeviceSensor $sensor)
    {
        // Check if user owns the device
        $this->authorize('update', $sensor->device);

        // Validate the new rule format
        $validated = $request->validate([
            'legend_label' => 'required|string|max:100',
            'duration_minutes' => 'required|integer|min:1',
        ]);

        // <-- FIX: Add 'is_active' => true when creating
        $rule = $sensor->alertRules()->create(array_merge($validated, [
            'is_active' => true 
        ]));

        return response()->json($rule, 201);
    }

    /**
     * Delete an alert rule.
     */
    public function destroy(AlertRule $alert)
    {
        $this->authorize('update', $alert->sensor->device);
        
        $alert->delete();
        
        return response()->json(null, 204);
    }
}