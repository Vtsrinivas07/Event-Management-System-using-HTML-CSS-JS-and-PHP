<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

start_app_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if (wants_json()) {
        json_response(['ok' => false, 'error' => 'Method not allowed'], 405);
    }
    header('Location: register.html');
    exit;
}

$data = get_request_data();
$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');
$confirm = (string) ($data['confirm_password'] ?? '');

if ($name === '') {
    $name = explode('@', $email)[0] ?: 'Guest';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $msg = 'Please enter a valid email address.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 422);
    }
    header('Location: register.html?error=' . urlencode($msg));
    exit;
}

if (strlen($password) < 6) {
    $msg = 'Password must be at least 6 characters long.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 422);
    }
    header('Location: register.html?error=' . urlencode($msg));
    exit;
}

if ($password !== $confirm) {
    $msg = 'Password and confirm password do not match.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 422);
    }
    header('Location: register.html?error=' . urlencode($msg));
    exit;
}

$conn = get_db_connection();

$checkStmt = $conn->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$checkStmt->bind_param('s', $email);
$checkStmt->execute();
$checkStmt->store_result();

if ($checkStmt->num_rows > 0) {
    $checkStmt->close();
    $conn->close();
    $msg = 'An account with this email already exists. Please log in.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 409);
    }
    header('Location: register.html?error=' . urlencode($msg));
    exit;
}
$checkStmt->close();

$hash = password_hash($password, PASSWORD_DEFAULT);
$insertStmt = $conn->prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
$insertStmt->bind_param('sss', $name, $email, $hash);

if (!$insertStmt->execute()) {
    $insertStmt->close();
    $conn->close();
    $msg = 'Registration failed. Please try again.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 500);
    }
    header('Location: register.html?error=' . urlencode($msg));
    exit;
}

$userId = (int) $insertStmt->insert_id;
$insertStmt->close();
$conn->close();

$_SESSION['user'] = [
    'id' => $userId,
    'name' => $name,
    'email' => $email,
];

if (wants_json()) {
    json_response([
        'ok' => true,
        'message' => 'Account created successfully.',
        'user' => $_SESSION['user'],
    ], 201);
}

header('Location: index.html');
exit;
