<?php

declare(strict_types=1);

header('Content-Type: application/json');
header('Cache-Control: public, max-age=300');
$url = 'https://api.nffis.com:81/api/map-configuration';
$payload = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 4]]));
$token = is_string($payload) ? (json_decode($payload, true)['mapbox_public_token'] ?? null) : null;
if (!is_string($token) || !preg_match('/^pk\.[A-Za-z0-9_.-]+$/D', $token)) {
    http_response_code(503);
    header('Cache-Control: no-store');
    $token = null;
}
echo json_encode(['mapbox_public_token' => $token]);
