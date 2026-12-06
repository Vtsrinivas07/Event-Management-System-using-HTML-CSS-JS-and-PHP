<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

start_app_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if (wants_json()) {
        json_response(['ok' => false, 'error' => 'Method not allowed'], 405);
    }
    header('Location: form.html');
    exit;
}

$data = get_request_data();

$customerName  = trim((string) ($data['name'] ?? ($data['customer_name'] ?? '')));
$customerEmail = strtolower(trim((string) ($data['email'] ?? ($data['customer_email'] ?? ''))));
$customerPhone = trim((string) ($data['phone'] ?? ($data['customer_phone'] ?? '')));
$city          = trim((string) ($data['city'] ?? 'Bengaluru'));
$eventType     = trim((string) ($data['events'] ?? ($data['event_type'] ?? '')));
$startDateStr  = trim((string) ($data['starting-date'] ?? ($data['starting_date'] ?? '')));
$endDateStr    = trim((string) ($data['ending-date'] ?? ($data['ending_date'] ?? '')));
$guestRange    = trim((string) ($data['no_of_people'] ?? ($data['guest_range'] ?? '')));
$rawPricing    = trim((string) ($data['pricing'] ?? ($data['package_tier'] ?? '')));
$notes         = trim((string) ($data['notes'] ?? ''));

$packageTier = normalize_package_tier($rawPricing);
$catalog     = get_inr_pricing_catalog();
$guestAddons = get_guest_addons();

if ($customerName === '' || !filter_var($customerEmail, FILTER_VALIDATE_EMAIL) || strlen(preg_replace('/\D/', '', $customerPhone)) < 10) {
    json_response(['ok' => false, 'error' => 'Please enter a valid full name, email, and 10+ digit phone number.'], 422);
}

if ($eventType === '' || $startDateStr === '' || $endDateStr === '' || !isset($guestAddons[$guestRange]) || $packageTier === null) {
    json_response(['ok' => false, 'error' => 'Please complete all event, date, guest capacity, and package fields.'], 422);
}

$startTs = strtotime($startDateStr);
$endTs   = strtotime($endDateStr);
if ($startTs === false || $endTs === false || $endTs < $startTs) {
    json_response(['ok' => false, 'error' => 'Ending date must be on or after the starting date.'], 422);
}

$daysCount = max(1, (int) floor(($endTs - $startTs) / 86400) + 1);
$baseAmount = $catalog[$packageTier];
$extraDaysAmount = $daysCount > 1 ? (int) round($baseAmount * 0.4 * ($daysCount - 1)) : 0;
$guestAddon = $guestAddons[$guestRange];
$subtotal = $baseAmount + $extraDaysAmount + $guestAddon;
$gstAmount = (int) round($subtotal * 0.18);
$totalAmount = $subtotal + $gstAmount;

$bookingRef = 'ECHO-' . date('Y') . '-' . str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
$userId = isset($_SESSION['user']['id']) ? (int) $_SESSION['user']['id'] : null;

$conn = get_db_connection();
$stmt = $conn->prepare(
    'INSERT INTO bookings (
        booking_ref, user_id, customer_name, customer_email, customer_phone,
        city, event_type, starting_date, ending_date, guest_range,
        package_tier, base_amount_inr, days_count, extra_days_amount_inr,
        guest_addon_inr, gst_amount_inr, total_amount_inr, notes, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "Confirmed")'
);

$stmt->bind_param(
    'sisssssssssiiiiiis',
    $bookingRef,
    $userId,
    $customerName,
    $customerEmail,
    $customerPhone,
    $city,
    $eventType,
    $startDateStr,
    $endDateStr,
    $guestRange,
    $packageTier,
    $baseAmount,
    $daysCount,
    $extraDaysAmount,
    $guestAddon,
    $gstAmount,
    $totalAmount,
    $notes
);

if (!$stmt->execute()) {
    $stmt->close();
    $conn->close();
    json_response(['ok' => false, 'error' => 'Could not save booking.'], 500);
}

$stmt->close();
$conn->close();

$bookingPayload = [
    'id' => $bookingRef,
    'customerName' => $customerName,
    'customerEmail' => $customerEmail,
    'customerPhone' => $customerPhone,
    'city' => $city,
    'eventType' => $eventType,
    'startingDate' => $startDateStr,
    'endingDate' => $endDateStr,
    'guestRange' => $guestRange,
    'packageTier' => $packageTier,
    'baseAmount' => $baseAmount,
    'daysCount' => $daysCount,
    'extraDaysAmount' => $extraDaysAmount,
    'guestAddon' => $guestAddon,
    'gstAmount' => $gstAmount,
    'totalAmount' => $totalAmount,
    'notes' => $notes,
    'status' => 'Confirmed',
    'createdAt' => date(DATE_ATOM),
];

if (wants_json()) {
    json_response(['ok' => true, 'booking' => $bookingPayload], 201);
}

header('Location: confirmation.html?id=' . urlencode($bookingRef));
exit;
