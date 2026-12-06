<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

start_app_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if (wants_json()) {
        json_response(['ok' => false, 'error' => 'Method not allowed'], 405);
    }
    header('Location: login.html');
    exit;
}

$data = get_request_data();
$email = strtolower(trim((string) ($data['email'] ?? '')));
$password = (string) ($data['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    $msg = 'Please enter a valid email and password.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 422);
    }
    header('Location: login.html?error=' . urlencode($msg));
    exit;
}

$conn = get_db_connection();
$stmt = $conn->prepare('SELECT id, name, email, password FROM users WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();
$row = $result ? $result->fetch_assoc() : null;
$stmt->close();

if (!$row) {
    $conn->close();
    $msg = 'Invalid email or password.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 401);
    }
    header('Location: login.html?error=' . urlencode($msg));
    exit;
}

$stored = (string) $row['password'];
$valid = password_verify($password, $stored);

// Gracefully upgrade legacy plaintext passwords from older installs on valid match
if (!$valid && hash_equals($stored, $password)) {
    $valid = true;
    $newHash = password_hash($password, PASSWORD_DEFAULT);
    $upStmt = $conn->prepare('UPDATE users SET password = ? WHERE id = ?');
    $uid = (int) $row['id'];
    $upStmt->bind_param('si', $newHash, $uid);
    $upStmt->execute();
    $upStmt->close();
}

$conn->close();

if (!$valid) {
    $msg = 'Invalid email or password.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 401);
    }
    header('Location: login.html?error=' . urlencode($msg));
    exit;
}

$displayName = trim((string) ($row['name'] ?? ''));
if ($displayName === '') {
    $displayName = explode('@', $row['email'])[0] ?: 'Guest';
}

$_SESSION['user'] = [
    'id' => (int) $row['id'],
    'name' => $displayName,
    'email' => $row['email'],
];

if (wants_json()) {
    json_response([
        'ok' => true,
        'message' => 'Logged in successfully.',
        'user' => $_SESSION['user'],
    ]);
}

header('Location: index.html');
exit;
