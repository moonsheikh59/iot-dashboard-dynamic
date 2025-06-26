<?php

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['*'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'], // Allow all headers, including Authorization and Content-Type
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true, // Allow cookies, authorization headers (important for Sanctum)
];
