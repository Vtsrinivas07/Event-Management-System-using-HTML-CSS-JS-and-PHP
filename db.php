<?php
declare(strict_types=1);

function start_app_session(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 86400 * 7,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

function wants_json(): bool
{
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    $xhr = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    return stripos($accept, 'application/json') !== false
        || strcasecmp($xhr, 'XMLHttpRequest') === 0
        || stripos($contentType, 'application/json') !== false;
}

function get_request_data(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '{}', true);
        return is_array($decoded) ? $decoded : [];
    }
    return $_POST;
}

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function get_db_connection(): mysqli
{
    $host = getenv('DB_HOST') ?: 'localhost';
    $user = getenv('DB_USER') ?: 'root';
    $pass = getenv('DB_PASS') !== false ? (string) getenv('DB_PASS') : '';
    $db   = getenv('DB_NAME') ?: 'echo-events';

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @new mysqli($host, $user, $pass, $db);

    if ($conn->connect_error) {
        if (wants_json()) {
            json_response([
                'ok' => false,
                'error' => 'Database connection failed. Please ensure MySQL is running and database/schema.sql is imported.',
            ], 500);
        }
        http_response_code(500);
        exit('Database connection failed.');
    }

    $conn->set_charset('utf8mb4');
    return $conn;
}

function get_inr_pricing_catalog(): array
{
    return [
        'Basic'  => 24999,
        'Prime'  => 49999,
        'Luxury' => 169999,
        'Ultra'  => 249999,
    ];
}

function get_guest_addons(): array
{
    return [
        '0-250'     => 0,
        '250-500'   => 10000,
        '500-1000'  => 25000,
        '1000-2000' => 50000,
    ];
}

function normalize_package_tier(string $raw): ?string
{
    $clean = strtolower(trim($raw));
    return match ($clean) {
        'basic', '24999', '₹24,999', '$299' => 'Basic',
        'prime', '49999', '₹49,999', '$599' => 'Prime',
        'luxury', '169999', '₹1,69,999', '$1999' => 'Luxury',
        'ultra', '249999', '₹2,49,999', '$2999' => 'Ultra',
        default => null,
    };
}
