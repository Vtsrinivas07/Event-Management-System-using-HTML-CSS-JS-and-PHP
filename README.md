# Echo Events — Event Management System

A full-featured, responsive **Event Management System** built with **HTML, CSS, JavaScript, and PHP / MySQL**. Echo Events enables clients to explore curated event categories, compare transparent **Indian Rupee (`₹` / INR)** packages, calculate live itemized quotes, book events, print GST receipts, manage bookings, and submit inquiries.

**Live Demo:** [event-management-system-using-html.vercel.app](https://event-management-system-using-html.vercel.app/)  
**Repository:** [github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP](https://github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP)

---

## Key Features

- **Indian Currency (`₹` / INR) Pricing & Live Quote Calculator**
  - Transparent `en-IN` rupee formatting (`₹24,999`, `₹49,999`, `₹1,69,999`, `₹2,49,999`) across package cards, booking forms, live estimates, and confirmation receipts.
  - Real-time breakdown covering base package rate, multi-day duration adjustments, guest capacity add-ons, and 18% GST.
- **Interactive Event Showcase & Booking Flows**
  - Responsive hero showcase carousel powered by **Swiper.js** and a 9-category event gallery (**Wedding Hall**, **Reception**, **Birthday Party**, **Waterfront & Ferry**, **Festival Event**, **Sports Event**, **Memorial Service**, **Corporate Event**, and **Concert**).
  - Clicking any event opens a photo lightbox with one-click **Book This Event** pre-fill.
  - Supports both a quick **Booking Modal** on `index.html` and a dedicated **Standalone Booking Page** (`form.html`) with Flatpickr date-range validation (`ending-date >= starting-date`).
- **Printable Confirmation Receipts & Booking Management**
  - Generates unique booking references (`ECHO-YYYY-XXXX`) and renders an itemized GST invoice on `confirmation.html` with print-friendly `@media print` styling.
  - **My Bookings** modal lets users inspect past/current reservations, open receipts, and cancel bookings.
- **Dual-Mode Persistence (`PHP + MySQL` & Static Hosting)**
  - Automatically detects whether PHP is running via `GET session.php`.
  - **PHP + MySQL Mode:** Uses `mysqli` prepared statements, `password_hash` / `password_verify`, and HTTP-only PHP sessions.
  - **Static Hosting Mode (Vercel / Live Server / GitHub Pages):** Persists accounts (with SHA-256 hashed passwords), sessions, bookings, and contact messages in `localStorage` without triggering failing `.php` POST requests.
- **Client Authentication & Contact Form**
  - Validated **Sign Up** (`register.html`), **Login** (`login.html`), password visibility toggles, inline password reset, and validated contact inquiry form (`contact.php`).

---

## INR Pricing & Quote Rules

| Package | Base Rate (1 Day, ≤250 Guests) | Highlights |
| --- | --- | --- |
| **Basic** | `₹24,999` | Venue selection, classic floral decor, vendor coordination, timeline, on-site coordinator |
| **Prime** *(Most Popular)* | `₹49,999` | Custom theme, enhanced lighting/decor, digital RSVP & guest management, AV setup, entertainment |
| **Luxury** | `₹1,69,999` | End-to-end production, bespoke e-invites & print suite, VIP concierge, designer stage, multi-team supervision |
| **Ultra** | `₹2,49,999` | Full-service luxury planning, grand architectural decor, VIP hospitality desk, 4K photo & drone film, full crew & security |

### Dynamic Adjustments

- **Multi-Day Events:** Day 1 is included in the base package; each additional day adds **40%** of the base package rate.
- **Guest Capacity Tiers:**
  - `0 – 250 Guests`: Included (`₹0`)
  - `250 – 500 Guests`: `+₹10,000`
  - `500 – 1,000 Guests`: `+₹25,000`
  - `1,000 – 2,000 Guests`: `+₹50,000`
- **Tax:** **18% GST** applied on the subtotal.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`assets/echo-core.js`, `app.js`)
- **UI Libraries:** [Swiper 9](https://swiperjs.com/), [Flatpickr](https://flatpickr.js.org/), [Font Awesome 6](https://fontawesome.com/), Google Fonts (`Poppins`)
- **Backend:** PHP 8+ (`mysqli` prepared statements, native sessions)
- **Database:** MySQL / MariaDB (`database/schema.sql`)

---

## Project Structure

```text
Event-Management-System-using-HTML-CSS-JS-and-PHP/
├── assets/
│   └── echo-core.js       # Shared INR pricing, quote calculator, validation & dual-mode API
├── database/
│   └── schema.sql         # MySQL schema for users, bookings, and messages
├── img/                   # Optimized event photography & Logo.png
├── index.html             # Main landing page (hero, services, about, gallery, pricing, reviews, contact)
├── index2.html            # Legacy entry redirect to index.html
├── form.html              # Standalone event booking form with live INR quote
├── confirmation.html      # Itemized INR receipt & printable confirmation page
├── login.html             # Client login & password reset page
├── register.html          # Client registration page
├── styles.css             # Responsive main application stylesheet
├── Si-Lo2.css             # Authentication pages stylesheet
├── app.js                 # Landing page UI, sliders, modals & event handlers
├── db.php                 # Database connection, session setup, JSON helpers & server-side INR catalog
├── session.php            # Active PHP session & backend capability endpoint
├── register.php           # Account registration endpoint (prepared statements + password_hash)
├── login.php              # Account authentication endpoint (password_verify)
├── logout.php             # Session termination endpoint
├── book.php               # Server-side INR calculation & booking creation endpoint
├── bookings.php           # Fetch user bookings / booking by ref & cancel booking endpoint
├── contact.php            # Validated contact inquiry endpoint
├── LICENSE                # MIT License
└── README.md              # Project documentation
```

---

## Getting Started

### Option 1: Run as a Static Site (Vercel / Live Server / Python)

No build step or PHP server is required to run the full UI and interactive booking flows:

1. Clone the repository:
   ```bash
   git clone https://github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP.git
   cd Event-Management-System-using-HTML-CSS-JS-and-PHP
   ```
2. Serve the root folder with any static server, for example:
   ```bash
   python -m http.server 8000
   ```
   Or open `index.html` using the **VS Code Live Server** extension (configured for port `5501` in `settings.json`).
3. Visit `http://localhost:8000` in your browser.

---

### Option 2: Run with PHP & MySQL (Full-Stack Mode)

1. **Import the Database Schema:**
   Import `database/schema.sql` into phpMyAdmin or run via MySQL CLI:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   This creates the `echo-events` database with three tables:
   - `users` (`id`, `name`, `email`, `password`, `created_at`)
   - `bookings` (`id`, `booking_ref`, `user_id`, customer & event details, itemized INR fields, `notes`, `status`, `created_at`)
   - `messages` (`id`, `name`, `email`, `phone`, `subject`, `message`, `created_at`)

2. **Configure Database Credentials (Optional):**
   `db.php` defaults to `localhost`, user `root`, empty password, and database `echo-events`. To override, set environment variables:
   - `DB_HOST`
   - `DB_USER`
   - `DB_PASS`
   - `DB_NAME`

3. **Start the PHP Server:**
   Place the folder in XAMPP/WAMP `htdocs` or start PHP's built-in server:
   ```bash
   php -S localhost:8000
   ```
   Then open `http://localhost:8000/index.html`.

---

## PHP Endpoints Reference

| Endpoint | Method | Description |
| --- | --- | --- |
| `session.php` | `GET` | Checks PHP backend availability and returns the current authenticated session user |
| `register.php` | `POST` | Validates user input, checks duplicate emails, hashes password, and creates a session |
| `login.php` | `POST` | Authenticates user credentials via `password_verify` and starts an HTTP-only session |
| `logout.php` | `POST` / `GET` | Clears session state and expires the session cookie |
| `book.php` | `POST` | Validates booking fields, calculates INR pricing & 18% GST server-side, and stores booking |
| `bookings.php` | `GET` / `POST` | Lists logged-in user bookings, fetches a booking by `id`, or cancels a booking (`action=cancel`) |
| `contact.php` | `POST` | Validates and stores customer inquiry messages in the `messages` table |

---

## License

Licensed under the [MIT License](LICENSE) — Copyright &copy; 2025 Tirumala Srinivas Vuriti.
