# Echo Events — Event Management System

A responsive Event Management System built with **HTML, CSS, JavaScript, and PHP/MySQL** featuring transparent **Indian Rupee (`₹`)** pricing, interactive event galleries, real-time quote estimation, printable receipts, user authentication, and booking management.

## Features

- **Indian Currency (`₹` / INR) Pricing & Live Quote Calculator**
  - Four packages: **Basic (`₹24,999`)**, **Prime (`₹49,999`)**, **Luxury (`₹1,69,999`)**, and **Ultra (`₹2,49,999`)**
  - Real-time calculation for multi-day durations, guest capacity tiers, and 18% GST
- **Dual-Mode Backend (`PHP + MySQL` & Static Hosting Compatible)**
  - Uses prepared statements (`mysqli`), `password_hash`/`password_verify`, and PHP sessions when hosted on Apache/XAMPP/PHP
  - Automatically falls back to persistent browser storage (`localStorage` + SHA-256 hashing) when deployed on static platforms like Vercel or VS Code Live Server
- **Complete End-to-End Flows**
  - Interactive event gallery with lightbox preview & pre-filled booking launch
  - Modal booking form & standalone `form.html` with Flatpickr date-range validation
  - Printable booking confirmation & itemized GST receipt (`confirmation.html`)
  - Client authentication (`login.html`, `register.html`, password reset) & **My Bookings** history with cancellation support
  - Validated contact inquiry form

## Database Setup (PHP + MySQL)

1. Import `database/schema.sql` into MySQL / phpMyAdmin to create the `echo-events` database and `users`, `bookings`, and `messages` tables.
2. Default credentials in `db.php` use `localhost`, user `root`, empty password, database `echo-events` (or configure via `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME` environment variables).
3. Serve the project with XAMPP, WAMP, or `php -S localhost:8000`.
