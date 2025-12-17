<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\AlertRule;
use App\Models\DeviceSensor;
use App\Models\SensorData;
use App\Mail\SensorAlert;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;


class CheckSensorAlerts extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'app:check-sensor-alerts';

    /**
     * The console command description.
     */
    protected $description = 'Check all active sensor alert rules and send emails if triggered.';

    /**
     * Execute the console command.
     */
public function handle()
{
    $this->info('🔍 CheckSensorAlerts command is running...');
    Log::info('CheckSensorAlerts command is running...');

    $rules = AlertRule::where('is_active', true)
        ->with('sensor', 'sensor.device.user')
        ->get();

    if ($rules->isEmpty()) {
        Log::info('...No active alert rules found.');
        return;
    }

    foreach ($rules as $rule) {
        $sensor = $rule->sensor;
        $user = $sensor->device->user ?? null;

        if (!$sensor || !$user) {
            Log::warning("Rule {$rule->id} skipped — Missing sensor or user.");
            continue;
        }

        Log::info("Checking rule {$rule->id} for sensor '{$sensor->name}'...");

        $latestData = \App\Models\SensorData::where('device_sensor_id', $sensor->id)
            ->orderBy('timestamp', 'desc')
            ->first();

        if (!$latestData) {
            Log::info("...Skipping rule: No data for sensor {$sensor->id}.");
            continue;
        }

        $currentValue = is_array($latestData->value)
            ? ($latestData->value['value'] ?? 0)
            : $latestData->value;

        $currentState = $this->getLegendStateForValue($sensor, $currentValue);

        Log::info("...Latest value: {$currentValue}. Current state: '{$currentState}'. Rule requires: '{$rule->legend_label}'.");

        if ($currentState === $rule->legend_label) {
            // ✅ Condition matched
            Log::info("...MATCH FOUND.");

            if (is_null($rule->triggered_since)) {
                // First trigger start
                $rule->triggered_since = now('UTC');
                $rule->save();

                Log::info("...First trigger detected. Timer started at {$rule->triggered_since}.");
            } else {
                // Duration since first trigger
                $secondsPassed = $rule->triggered_since->diffInSeconds(now('UTC'));
                $durationInSeconds = ($rule->duration_minutes ?? 0) * 60;

                Log::info("...Already triggered. {$secondsPassed} sec passed. Duration needed: {$durationInSeconds} sec.");

                $durationMet = $secondsPassed >= $durationInSeconds;
                $alreadyNotified = $rule->last_notified_at && $rule->last_notified_at->gt($rule->triggered_since);

                if ($durationMet && !$alreadyNotified) {
                    // Send alert
                    try {
                        $this->info("🚨 Sending alert mail for rule ID {$rule->id} to {$user->email}");
                        Log::info("Triggering mail for rule ID {$rule->id} to {$user->email}");

                       Mail::to($user->email)->send(new SensorAlert($rule, $currentValue));


                        $rule->last_notified_at = now('UTC');
                        $rule->save();

                        Log::info("✅ Mail sent successfully for rule ID {$rule->id}.");
                    } catch (\Exception $e) {
                        Log::error("❌ Failed to send mail for rule ID {$rule->id}: " . $e->getMessage());
                    }
                } elseif ($durationMet) {
                    Log::info("...Duration met but already notified. Skipping.");
                } else {
                    Log::info("...Duration not yet met. Waiting.");
                }
            }
        } else {
            // ❌ Condition not met — reset trigger
            if (!is_null($rule->triggered_since)) {
                Log::info("...Condition cleared. Resetting trigger for rule ID {$rule->id}.");
                $rule->triggered_since = null;
                $rule->save();
            } else {
                Log::info("...No match. State is normal.");
            }
        }
    }

    $this->info('✅ CheckSensorAlerts command finished.');
    Log::info('CheckSensorAlerts command finished.');
}



    /**
     * Determines the legend state (label) for a given sensor and value.
     * This logic mimics your frontend thresholds.
     */
    private function getLegendStateForValue(DeviceSensor $sensor, $value)
    {
        $legendConfig = $sensor->legend_config;
        if (is_null($legendConfig)) {
            return null;
        }

        $gaugeRanges = $legendConfig['gauge_ranges'] ?? [];
        $barRanges = $legendConfig['bar_ranges'] ?? [];
        $ranges = array_merge($gaugeRanges, $barRanges);

        if (empty($ranges)) {
            return null;
        }

        // Sort ranges ascending by 'max'
        usort($ranges, function ($a, $b) {
            return $a['max'] <=> $b['max'];
        });

        foreach ($ranges as $range) {
            if ($value <= $range['max']) {
                return $range['label'];
            }
        }

        // If the value is greater than all defined max ranges, it does not match
        // any specific state, so we return null. This allows the alert to reset.
        return null;
    }
}