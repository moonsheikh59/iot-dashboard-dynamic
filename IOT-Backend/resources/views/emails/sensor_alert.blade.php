<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sensor Alert</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .container {
            width: 90%;
            max-width: 600px;
            margin: 20px auto;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        .header {
            background-color: #d9534f; /* Red for alert */
            color: #ffffff;
            padding: 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 30px;
        }
        .content p {
            margin-bottom: 20px;
        }
        .highlight {
            font-weight: bold;
            color: #d9534f;
        }
        .details {
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 5px;
        }
        .details ul {
            list-style-type: none;
            padding-left: 0;
            margin: 0;
        }
        .details li {
            margin-bottom: 10px;
        }
        .details li strong {
            display: inline-block;
            width: 130px;
            color: #555;
        }
        .footer {
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #888;
            background-color: #f9f9f9;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Sensor Alert</h1>
        </div>
        <div class="content">
            <p>This is an automated alert to notify you that your sensor <strong>{{ $rule->sensor->name }}</strong> has entered the <span class="highlight">'{{ $rule->legend_label }}'</span> state.</p>
            
            <p>The sensor has been in this state for at least <strong>{{ $rule->duration_minutes }} minutes</strong>.</p>
            
            <div class="details">
                <ul>
                    <li><strong>Device:</strong> {{ $rule->sensor->device->device_name }}</li>
                    <li><strong>Sensor:</strong> {{ $rule->sensor->name }}</li>
                    <li><strong>Alert State:</strong> '{{ $rule->legend_label }}'</li>
                    <li><strong>Current Value:</strong> {{ $currentValue }} {{ $rule->sensor->unit }}</li>
                </ul>
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} {{ config('app.name') }}. All rights reserved.</p>
        </div>
    </div>
</body>
</html>