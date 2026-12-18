<?php

declare(strict_types=1);

// Accept only the authorized browser token and keep its value outside Git.
$approvedDigest = 'fdda4c6c9f750be510f9ced76f0e10926855973ddd392e1812cfce347dbdf6dd';
$path = sys_get_temp_dir().'/nffis-mapbox-public-'.hash('sha256', __DIR__);
$isApproved = static fn ($value): bool => is_string($value)
    && preg_match('/^pk\.[A-Za-z0-9_.-]+$/D', $value)
    && hash_equals($approvedDigest, hash('sha256', $value));

header('Content-Type: application/json');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    header('Cache-Control: no-store');
    $token = trim(file_get_contents('php://input', false, null, 0, 256));
    if (!$isApproved($token)) {
        http_response_code(403);
        exit;
    }
    umask(0077);
    http_response_code(file_put_contents($path, $token, LOCK_EX) === false ? 500 : 204);
    exit;
}

$token = is_file($path) ? file_get_contents($path) : null;
if (!$isApproved($token)) {
    $token = null;
    http_response_code(503);
    header('Cache-Control: no-store');
} else {
    header('Cache-Control: public, max-age=300');
}
echo json_encode(['mapbox_public_token' => $token]);