<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

start_app_session();

$user = $_SESSION['user'] ?? null;

json_response([
    'ok' => true,
    'backend' => 'php',
    'authenticated' => $user !== null,
    'user' => $user,
]);
