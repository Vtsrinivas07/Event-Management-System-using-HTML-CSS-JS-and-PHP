<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

start_app_session();

$conn = get_db_connection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $ref = trim((string) ($_GET['id'] ?? ''));
    if ($ref !== '') {
        $stmt = $conn->prepare('SELECT * FROM bookings WHERE booking_ref = ? LIMIT 1');
        $stmt->bind_param('s', $ref);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        $conn->close();
        if (!$row) {
            json_response(['ok' => false, 'error' => 'Booking not found.'], 404);
        }
        json_response(['ok' => true, 'booking' => format_booking_row($row)]);
    }

    if (!isset($_SESSION['user'])) {
        $conn->close();
        json_response(['ok' => true, 'bookings' => []]);
    }

    $uid = (int) $_SESSION['user']['id'];
    $email = (string) $_SESSION['user']['email'];
    $stmt = $conn->prepare(
        'SELECT * FROM bookings WHERE user_id = ? OR customer_email = ? ORDER BY created_at DESC LIMIT 50'
    );
    $stmt->bind_param('is', $uid, $email);
    $stmt->execute();
    $res = $stmt->get_result();
    $list = [];
    while ($row = $res->fetch_assoc()) {
        $list[] = format_booking_row($row);
    }
    $stmt->close();
    $conn->close();
    json_response(['ok' => true, 'bookings' => $list]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = get_request_data();
    $action = $data['action'] ?? '';
    $ref = trim((string) ($data['id'] ?? ''));

    if ($action === 'cancel' && $ref !== '' && isset($_SESSION['user'])) {
        $uid = (int) $_SESSION['user']['id'];
        $email = (string) $_SESSION['user']['email'];
        $stmt = $conn->prepare(
            'UPDATE bookings SET status = "Cancelled" WHERE booking_ref = ? AND (user_id = ? OR customer_email = ?)'
        );
        $stmt->bind_param('sis', $ref, $uid, $email);
        $stmt->execute();
        $affected = $stmt->affected_rows;
        $stmt->close();
        $conn->close();
        json_response(['ok' => $affected > 0]);
    }
}

$conn->close();
json_response(['ok' => false, 'error' => 'Unsupported request.'], 400);

function format_booking_row(array $row): array
{
    return [
        'id' => $row['booking_ref'],
        'customerName' => $row['customer_name'],
        'customerEmail' => $row['customer_email'],
        'customerPhone' => $row['customer_phone'],
        'city' => $row['city'],
        'eventType' => $row['event_type'],
        'startingDate' => $row['starting_date'],
        'endingDate' => $row['ending_date'],
        'guestRange' => $row['guest_range'],
        'packageTier' => $row['package_tier'],
        'baseAmount' => (int) $row['base_amount_inr'],
        'daysCount' => (int) $row['days_count'],
        'extraDaysAmount' => (int) $row['extra_days_amount_inr'],
        'guestAddon' => (int) $row['guest_addon_inr'],
        'gstAmount' => (int) $row['gst_amount_inr'],
        'totalAmount' => (int) $row['total_amount_inr'],
        'notes' => $row['notes'] ?? '',
        'status' => $row['status'],
        'createdAt' => $row['created_at'],
    ];
}
