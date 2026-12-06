# Echo Events — Event Management System

**Echo Events** is a full-stack, responsive Event Management Web Application built with **HTML5, CSS3, Vanilla JavaScript, PHP 8+, and MySQL**. It provides an end-to-end platform for browsing event categories, exploring service offerings, booking events through either an inline modal or standalone checkout flow, managing reservations, authenticating clients, generating printable confirmation receipts, and submitting inquiries.

- **Live Deployment:** [https://event-management-system-using-html.vercel.app/](https://event-management-system-using-html.vercel.app/)
- **Source Repository:** [https://github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP](https://github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP)

---

## Table of Contents

- [Pages & User Interface](#pages--user-interface)
- [Core Functionality & User Workflows](#core-functionality--user-workflows)
- [System Architecture & Dual-Mode Backend](#system-architecture--dual-mode-backend)
- [Security & Performance](#security--performance)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [PHP Backend Endpoints](#php-backend-endpoints)
- [Local Setup & Running](#local-setup--running)
- [Deployment](#deployment)
- [License](#license)

---

## Pages & User Interface

| Page | Purpose |
| --- | --- |
| `index.html` | Primary single-page portal containing the fixed navigation header, mobile drawer, hero showcase slider, services grid, company overview, 9-category event gallery with lightbox, pricing packages, client reviews carousel, contact form, footer, booking modal, and **My Bookings** modal. |
| `form.html` | Dedicated standalone booking page linked from pricing package cards (`?package=`) and the footer. Automatically pre-fills query parameters (`package`, `event`, `city`) and signed-in user details. |
| `confirmation.html` | Booking confirmation and itemized receipt view loaded via booking reference (`?id=ECHO-YYYY-XXXX`) or query parameters, featuring print-ready `@media print` styling. |
| `login.html` | Client login page with email/password validation, password visibility toggle, inline alert feedback, and a built-in **Forgot Password** reset panel. |
| `register.html` | Client registration page with full name, email, password strength check, confirm-password matching, and automatic session sign-in. |

---

## Core Functionality & User Workflows

### 1. Landing Portal & Navigation (`index.html`, `app.js`, `styles.css`)
- **Responsive Header & Mobile Menu:** Fixed translucent navigation bar with desktop links (`Home`, `Services`, `About`, `Events`, `Pricing`, `Reviews`, `Contact`), auth controls, and a mobile hamburger drawer (`#menu-bars`) that toggles cleanly and closes on link click, outside click, scroll, or `Escape`.
- **Hero Showcase Slider:** Coverflow carousel powered by Swiper 9 featuring 7 curated event slides with navigation arrows, pagination dots, and direct CTAs (**Book Now** and **View Packages**).
- **Services Showcase:** 6 core offerings arranged in a responsive grid (*Invitation Card Design*, *Photos & Videos*, *Entertainment*, *Event Vehicles*, *Venue Selection*, and *Food Catering*).
- **About Section:** Company overview paired with key operational highlights (*500+ Events Delivered*, *5+ Major Indian Cities*, *98% Client Rating*, *24/7 On-Site Support*).
- **Events Gallery & Lightbox:** 9 event categories (*Wedding Hall*, *Reception*, *Birthday Party*, *Waterfront & Ferry*, *Festival Event*, *Sports Event*, *Memorial Service*, *Corporate Event*, and *Concert*). Clicking any card opens a lightbox preview (`#galleryLightbox`); clicking the quick-book action opens `#bookform` with that event category pre-selected.
- **Pricing Packages:** Four aligned package cards (*Basic*, *Prime*, *Luxury*, *Ultra*) displaying included deliverables and checkout links routed to `form.html?package=<Tier>`.
- **Client Reviews Carousel:** Multi-breakpoint Swiper review slider displaying 5 verified customer testimonials with 5-star ratings.
- **Contact Inquiry Form & Footer:** Validated contact form (`#contactForm`) plus footer branch links (*Bengaluru*, *Hyderabad*, *Delhi*, *Kolkata*, *Chennai*) that launch the booking modal pre-filled with the selected city.

### 2. Event Booking Flow (`#bookform` & `form.html`)
- Collects client contact details (`name`, `email`, `phone`, `city`), event schedule (`starting-date`, `ending-date`), category (`events`), expected guest range (`no_of_people`), package selection (`pricing`), and optional notes (`notes`).
- Uses **Flatpickr** date pickers with `minDate: "today"` and automatic synchronization so `ending-date` cannot precede `starting-date`.
- Updates a live itemized cost summary as fields change (`setupBookingWidget` in `assets/echo-core.js`).
- Generates a unique booking reference (`ECHO-YYYY-XXXX`), saves the record, and redirects to `confirmation.html?id=<booking_ref>`.

### 3. Booking Confirmation & Management (`confirmation.html` & **My Bookings**)
- **Receipt Page (`confirmation.html`):** Fetches the reservation from the backend/local store by `id` (or safely parses URL parameters) and displays booking status (`Confirmed` or `Cancelled`), event schedule, client info, itemized summary, **Print / Save Receipt** action, and fallback empty state when visited without parameters.
- **My Bookings Modal (`#myBookingsModal`):** Accessible from the top navigation bar; lists reservations with status badges, receipt links, and one-click booking cancellation.

### 4. Client Authentication (`login.html`, `register.html`, `Si-Lo2.css`)
- Supports account creation (`name`, `email`, `password`, `confirm_password`), login validation, password visibility toggles, session persistence in the header (`Hi, <Name>`, **My Bookings**, **Logout**), and password reset.

---

## System Architecture & Dual-Mode Backend

The frontend application communicates through a unified API layer (`EchoCore.EchoAPI` in `assets/echo-core.js`) that adapts automatically to the hosting environment:

1. **Environment Detection (`detectPhpBackend`):**
   - On load, `echo-core.js` sends a single cached `GET session.php` check.
   - If the server executes PHP and returns `application/json`, **PHP + MySQL mode** is active for all subsequent requests.
   - If the server is static (such as Vercel, GitHub Pages, VS Code Live Server, or `python -m http.server`) and returns raw `<?php` source or non-JSON responses, **Static Browser Persistence mode** takes over automatically without firing failing `.php` POST requests.

2. **PHP + MySQL Mode:**
   - All auth, booking, booking-history, and contact operations are processed by PHP endpoints (`register.php`, `login.php`, `logout.php`, `book.php`, `bookings.php`, `contact.php`) backed by MySQL (`database/schema.sql`).
   - Supports both AJAX JSON requests (`Accept: application/json`) and standard HTML form submissions.

3. **Static Browser Persistence Mode:**
   - Uses `localStorage` keys (`echo_users_v1`, `echo_session_v1`, `echo_bookings_v1`, `echo_messages_v1`) to store registered users, active user session, event bookings, and contact messages locally across reloads.

---

## Security & Performance

- **SQL Injection Prevention:** Every database query in PHP uses `mysqli` prepared statements (`prepare`, `bind_param`, `execute`).
- **Password Hashing:**
  - PHP backend hashes passwords using `password_hash(..., PASSWORD_DEFAULT)` and verifies with `password_verify()`, while transparently upgrading any legacy plaintext rows on valid match.
  - Static mode hashes passwords with salted SHA-256 via `crypto.subtle.digest` (with deterministic FNV-1a fallback when Web Crypto is unavailable).
- **Session Hardening:** `start_app_session()` in `db.php` configures cookies with `httponly: true` and `samesite: Lax`.
- **XSS Protection:** `escapeHtml()` sanitizes all dynamic text before DOM rendering in `app.js`, `assets/echo-core.js`, and `confirmation.html`.
- **Server-Side Pricing Authority:** `book.php` recalculates all package amounts and totals server-side rather than trusting client-supplied totals.
- **Asset & Layout Optimization:** All 23 media files in `img/` are resized and compressed (progressive JPEGs and optimized PNG icon) for fast page loads, and responsive CSS media queries (`1024px`, `900px`, `600px`) prevent horizontal overflow on mobile and desktop screens.

---

## Tech Stack

- **Markup & Styling:** HTML5, CSS3 (CSS custom properties, Flexbox, CSS Grid, `@media print`)
- **Client Scripting:** Vanilla JavaScript (`assets/echo-core.js`, `app.js`)
- **Frontend Libraries (CDN):**
  - [Swiper 9](https://swiperjs.com/) — Hero coverflow & client review sliders
  - [Flatpickr](https://flatpickr.js.org/) — Date pickers & date-range constraints
  - [Font Awesome 6.4](https://fontawesome.com/) — UI icons
  - Google Fonts (`Poppins`) — Typography
- **Backend & Storage:** PHP 8+, MySQL / MariaDB (`mysqli`), Browser `localStorage` fallback

---

## Project Structure

```text
Event-Management-System-using-HTML-CSS-JS-and-PHP/
├── assets/
│   └── echo-core.js       # Shared constants, validation, quote engine, toasts & dual-mode API
├── database/
│   └── schema.sql         # MySQL database & table definitions (users, bookings, messages)
├── img/                   # Optimized event, gallery, review & brand logo images (23 files)
├── index.html             # Main landing page & modals (booking, gallery lightbox, my bookings)
├── form.html              # Standalone event booking form
├── confirmation.html      # Booking confirmation & printable receipt
├── login.html             # Client login & password reset page
├── register.html          # Client registration page
├── styles.css             # Main application & responsive styles
├── Si-Lo2.css             # Login & registration page styles
├── app.js                 # Main page interactions, sliders, modals, auth header & contact handler
├── db.php                 # MySQL connection, session config, request/JSON helpers & catalog
├── session.php            # GET endpoint returning PHP availability & active user session
├── register.php           # POST endpoint for user registration
├── login.php              # POST endpoint for user authentication
├── logout.php             # POST/GET endpoint to destroy the user session
├── book.php               # POST endpoint to validate & persist event bookings
├── bookings.php           # GET/POST endpoint to query or cancel bookings
├── contact.php            # POST endpoint to validate & store contact messages
├── .gitattributes         # Git text/LF line-ending rules
├── LICENSE                # MIT License
└── README.md              # Project documentation
```

---

## Database Schema

Defined in `database/schema.sql` for database **`echo-events`**:

1. **`users`**
   - `id` (PK, auto-increment), `name`, `email` (unique), `password` (bcrypt/argon hash), `created_at`
2. **`bookings`**
   - `id` (PK, auto-increment), `booking_ref` (unique `ECHO-YYYY-XXXX`), `user_id` (nullable FK to `users.id` with `ON DELETE SET NULL`), `customer_name`, `customer_email`, `customer_phone`, `city`, `event_type`, `starting_date`, `ending_date`, `guest_range`, `package_tier`, `base_amount_inr`, `days_count`, `extra_days_amount_inr`, `guest_addon_inr`, `gst_amount_inr`, `total_amount_inr`, `notes`, `status` (`Confirmed` / `Cancelled`), `created_at`
3. **`messages`**
   - `id` (PK, auto-increment), `name`, `email`, `phone`, `subject`, `message`, `created_at`

---

## PHP Backend Endpoints

| Endpoint | Method | Request Parameters / Body | Behavior |
| --- | --- | --- | --- |
| `session.php` | `GET` | — | Returns `{ ok, backend: "php", authenticated, user }` |
| `register.php` | `POST` | `name`, `email`, `password`, `confirm_password` | Validates fields, checks uniqueness, hashes password, creates session |
| `login.php` | `POST` | `email`, `password` | Verifies credentials via `password_verify()`, sets `$_SESSION['user']` |
| `logout.php` | `POST` / `GET` | — | Clears session array, expires session cookie, destroys session |
| `book.php` | `POST` | `name`, `email`, `phone`, `city`, `events`, `starting-date`, `ending-date`, `no_of_people`, `pricing`, `notes` | Validates inputs, calculates totals server-side, stores booking, returns receipt payload |
| `bookings.php` | `GET` | Optional `?id=<booking_ref>` | Fetches a single booking by reference or all bookings for the logged-in user |
| `bookings.php` | `POST` | `action: "cancel"`, `id` | Updates matching user booking status to `Cancelled` |
| `contact.php` | `POST` | `name`, `email`, `phone`, `subject`, `message` | Validates fields and inserts inquiry into `messages` |

---

## Local Setup & Running

### Option A: Static Development Server (No PHP/MySQL Required)

1. Clone the repository:
   ```bash
   git clone https://github.com/Vtsrinivas07/Event-Management-System-using-HTML-CSS-JS-and-PHP.git
   cd Event-Management-System-using-HTML-CSS-JS-and-PHP
   ```
2. Start any static HTTP server from the project root:
   ```bash
   python -m http.server 8000
   ```
   Or open `index.html` with the **VS Code Live Server** extension.
3. Open `http://localhost:8000/index.html`.

### Option B: Full-Stack PHP + MySQL Server

1. **Create the Database:**
   Import `database/schema.sql` using phpMyAdmin or the MySQL CLI:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Database Configuration (Optional):**
   `db.php` connects by default using `host = localhost`, `user = root`, `password = ""`, and `database = echo-events`. Override via environment variables if needed:
   - `DB_HOST`
   - `DB_USER`
   - `DB_PASS`
   - `DB_NAME`
3. **Run PHP Server:**
   Place the project folder inside XAMPP/WAMP `htdocs` (and start Apache + MySQL), or launch PHP's built-in server:
   ```bash
   php -S localhost:8000
   ```
4. Open `http://localhost:8000/index.html`.

---

## Deployment

- **Static Platforms (Vercel / Netlify / GitHub Pages):** Deploy directly from the `main` branch with no build command or output directory overrides required; the frontend runs completely client-side with persistent browser storage.
- **PHP + MySQL Hosts (Apache / Nginx + PHP-FPM / Shared Hosting):** Upload the repository root, import `database/schema.sql`, and configure `DB_HOST`, `DB_USER`, `DB_PASS`, and `DB_NAME`.

---

## License

This project is licensed under the [MIT License](LICENSE) — Copyright &copy; 2025 Tirumala Srinivas Vuriti.
