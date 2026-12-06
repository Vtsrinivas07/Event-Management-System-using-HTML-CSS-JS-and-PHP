<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if (wants_json()) {
        json_response(['ok' => false, 'error' => 'Method not allowed'], 405);
    }
    header('Location: index.html#contact');
    exit;
}

$data = get_request_data();
$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$phone = trim((string) ($data['phone'] ?? ''));
$subject = trim((string) ($data['subject'] ?? ''));
$message = trim((string) ($data['message'] ?? ''));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $subject === '' || $message === '') {
    $msg = 'Please complete your name, valid email, subject, and message.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 422);
    }
    header('Location: index.html?contact=error#contact');
    exit;
}

$conn = get_db_connection();
$stmt = $conn->prepare('INSERT INTO messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)');
$stmt->bind_param('sssss', $name, $email, $phone, $subject, $message);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    $msg = 'Unable to send message right now. Please try again.';
    if (wants_json()) {
        json_response(['ok' => false, 'error' => $msg], 500);
    }
    header('Location: index.html?contact=error#contact');
    exit;
}

$insertId = (int) $stmt->insert_id;
$stmt->close();
$conn->close();

if (wants_json()) {
    json_response([
        'ok' => true,
        'id' => $insertId,
        'message' => 'Thank you! Your message has been received. Our team will contact you shortly.',
    ], 201);
}

header('Location: index.html?contact=sent#contact');
exit;
