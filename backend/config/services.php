<?php

return [
    'frontend_url' => rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/'),

    'brevo' => [
        'api_key' => env('BREVO_API_KEY', ''),
        'from_address' => env('MAIL_FROM_ADDRESS', 'krisdiantorobayu52@gmail.com'),
        'from_name' => env('MAIL_FROM_NAME', 'Intan Buket eKatalog'),
    ],
];
