<?php

namespace App\Http\Controllers\Api\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Dashboard;
use App\Models\Device;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DashboardController extends Controller
{
    /**
     * Display the specified dashboard with its widgets.
     */
    public function show(Device $device)
    {
        // Security check: ensure the requested device belongs to the authenticated user
        if ($device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Find the dashboard for this user and device, and load its widgets
        $dashboard = Dashboard::with('widgets')
            ->where('user_id', auth()->id())
            ->where('device_id', $device->id)
            ->first();

        // If no dashboard has been saved yet, return a response with an empty widgets array
        if (!$dashboard) {
            return response()->json(['widgets' => []]);
        }

        return response()->json($dashboard);
    }

    /**
     * Store a newly created or updated dashboard layout in storage.
     */
    public function store(Request $request, Device $device)
    {
        // Security check
        if ($device->user_id !== auth()->id()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Validate that the sensor IDs in the payload actually belong to the device
        $deviceSensorIds = $device->sensors()->pluck('id');

        $validated = $request->validate([
            'widgets' => 'present|array',
            'widgets.*.widgetType' => 'required|string',
            'widgets.*.sensorId' => ['required', 'integer', Rule::in($deviceSensorIds)],
            'widgets.*.layout.w' => 'required|integer',
            'widgets.*.layout.h' => 'required|integer',
            'widgets.*.config' => 'required|array',
        ]);

        try {
            DB::transaction(function () use ($validated, $device) {
                // Find or create the dashboard "container" for this user and device
                $dashboard = Dashboard::firstOrCreate([
                    'user_id' => auth()->id(),
                    'device_id' => $device->id,
                ]);

                // Clear out the old widget configuration for a clean save
                $dashboard->widgets()->delete();

                // Re-create all widgets from the request payload
                foreach ($validated['widgets'] as $widgetData) {
                    $dashboard->widgets()->create([
                        'device_sensor_id' => $widgetData['sensorId'],
                        'widget_type' => $widgetData['widgetType'],
                        'layout_w' => $widgetData['layout']['w'],
                        'layout_h' => $widgetData['layout']['h'],
                        'config' => $widgetData['config'],
                    ]);
                }
            });

            return response()->json(['message' => 'Dashboard saved successfully!'], 200);

        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to save dashboard.', 'error' => $e->getMessage()], 500);
        }
    }

    //Main Dashboard Functions
   public function showUser(Request $request)
    {
        $user = $request->user();

        // 👇 IMPORTANT: dashboard_type = 'user'
        $dashboard = Dashboard::firstOrCreate(
            [
                'user_id'        => $user->id,
                'dashboard_type' => 'user',
            ],
            [
                'device_id' => null,
                'name'      => 'My Main Dashboard',
            ]
        );

        $widgets = $dashboard->widgets()
            ->orderBy('id')
            ->get()
            ->map(function ($w) {
                return [
                    'id'         => $w->id,
                    'widget_type'=> $w->widget_type,
                    'layout_w'   => $w->layout_w,
                    'layout_h'   => $w->layout_h,
                    'config'     => $w->config,
                ];
            });

        return response()->json([
            'dashboard_id' => $dashboard->id,
            'widgets'      => $widgets,
        ]);
    }

    // POST /api/user-dashboard
    public function saveUser(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'widgets'                       => ['required', 'array'],
            'widgets.*.widgetType'          => ['required', 'string'],
            'widgets.*.layout.w'            => ['required', 'integer', 'min:1'],
            'widgets.*.layout.h'            => ['required', 'integer', 'min:1'],
            'widgets.*.config'              => ['required', 'array'],
        ]);

        // 👇 same keys as in show(): user + type = 'user'
        $dashboard = Dashboard::firstOrCreate(
            [
                'user_id'        => $user->id,
                'dashboard_type' => 'user',
            ],
            [
                'device_id' => null,
                'name'      => 'My Main Dashboard',
            ]
        );

        // Remove old widgets for this user-dashboard
        $dashboard->widgets()->delete();

        foreach ($validated['widgets'] as $w) {
            $dashboard->widgets()->create([
                'widget_type'     => $w['widgetType'],
                // user dashboard -> no specific sensor
                'device_sensor_id'=> null,
                'layout_w'        => $w['layout']['w'],
                'layout_h'        => $w['layout']['h'],
                'config'          => $w['config'],
            ]);
        }

        return response()->json([
            'message'       => 'User dashboard saved',
            'dashboard_id'  => $dashboard->id,
        ]);
    }
}
