<!DOCTYPE html>
<html>
<head>
    <title>IoT Device Alert</title>
</head>
<body style="font-family: Arial, sans-serif; color: #333;">
    <h1 style="color: #d9534f;">Alert Triggered!</h1>
    <p>This is an automated notification to inform you that an alert rule you configured has been triggered.</p>
    
    <h2>Alert Details:</h2>
    <ul>
        <li><strong>Device:</strong> {{ $alert->deviceSensor->device->device_name }}</li>
        <li><strong>Sensor:</strong> {{ $alert->deviceSensor->name }}</li>
        <li><strong>Rule:</strong> Value {{ str_replace('_', ' ', $alert->condition) }} {{ $alert->threshold }} for more than {{ $alert->duration_minutes }} minutes.</li>
        <li><strong>Triggered Value:</strong> {{ $sensorData->value['value'] }} {{ $alert->deviceSensor->unit }}</li>
        <li><strong>Time:</strong> {{ $sensorData->timestamp->format('Y-m-d H:i:s') }}</li>
    </ul>

    <p>Please check your dashboard for more details.</p>
    <p>Thank you,</p>
    <p>Your IoT Monitoring System</p>
</body>
</html>
