<?php

namespace App\Http\Controllers\Api\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\DeviceSensor;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;


class DeviceSensorController extends Controller
{
      // ... all your existing controller functions (index, show, store, etc.) ...

    /**
     * Update the default legend settings for a specific sensor.
     */
    public function updateSettings(Request $request, DeviceSensor $sensor)
    {
        // 1. Validate the incoming data
        $validated = $request->validate([
            'legend_config' => 'required|array',
            'legend_config.gauge_ranges' => 'nullable|array',
            'legend_config.gauge_ranges.*.label' => 'required_with:legend_config.gauge_ranges|string|max:100',
            'legend_config.gauge_ranges.*.max' => 'required_with:legend_config.gauge_ranges|numeric',
            'legend_config.gauge_ranges.*.colorClass' => 'required_with:legend_config.gauge_ranges|string|max:100',
            
            'legend_config.bar_ranges' => 'nullable|array',
            'legend_config.bar_ranges.*.label' => 'required_with:legend_config.bar_ranges|string|max:100',
            'legend_config.bar_ranges.*.max' => 'required_with:legend_config.bar_ranges|numeric',
            'legend_config.bar_ranges.*.colorClass' => 'required_with:legend_config.bar_ranges|string|max:100',
        ]);

        // 2. Update the sensor
        // Because 'legend_config' is in $fillable and $casts, this works perfectly.
        $sensor->update([
            'legend_config' => $validated['legend_config']
        ]);

        // 3. Return a success response
        return response()->json([
            'message' => 'Sensor settings updated successfully.',
            'sensor' => $sensor->fresh() // Return the updated sensor
        ]);
    }

}
