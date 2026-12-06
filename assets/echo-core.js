(function (global) {
  "use strict";

  const PACKAGES = {
    Basic: {
      tier: "Basic",
      price: 24999,
      features: [
        "Venue Selection Assistance",
        "Classic Stage & Floral Decor",
        "Vendor Coordination",
        "Event Day Timeline Creation",
        "On-Site Event Coordinator",
      ],
    },
    Prime: {
      tier: "Prime",
      price: 49999,
      featured: true,
      features: [
        "Custom Theme Conceptualization",
        "Enhanced Lighting & Decor",
        "Digital RSVP & Guest Management",
        "Professional Audio-Visual Setup",
        "Live Entertainment Arrangements",
      ],
    },
    Luxury: {
      tier: "Luxury",
      price: 169999,
      features: [
        "End-to-End Event Production",
        "Bespoke E-Invitations & Print Suite",
        "VIP Guest Concierge & Hospitality",
        "Designer Mandap / Stage Decor",
        "Dedicated Multi-Team Supervision",
      ],
    },
    Ultra: {
      tier: "Ultra",
      price: 249999,
      features: [
        "Full-Service Luxury Event Planning",
        "Grand Architectural & Floral Styling",
        "Celebrity / VIP Hospitality Desk",
        "4K Cinematic Photo & Drone Film",
        "Complete On-Ground Crew & Security",
      ],
    },
  };

  const GUEST_TIERS = {
    "0-250": { label: "0 – 250 Guests", addon: 0 },
    "250-500": { label: "250 – 500 Guests", addon: 10000 },
    "500-1000": { label: "500 – 1,000 Guests", addon: 25000 },
    "1000-2000": { label: "1,000 – 2,000 Guests", addon: 50000 },
  };

  const EVENT_CATEGORIES = [
    {
      value: "Wedding Hall",
      title: "Wedding Hall",
      image: "img/gallery1.jpg",
      description:
        "Grand mandap styling, ambient chandeliers, hospitality desks, and seamless ceremony execution.",
    },
    {
      value: "Reception",
      title: "Reception",
      image: "img/gallery2.jpg",
      description:
        "Candlelit banquet tables, fairy-light canopies, live acoustic sets, and curated multi-course dining.",
    },
    {
      value: "Birthday Party",
      title: "Birthday Party",
      image: "img/gallery3.jpg",
      description:
        "Themed decor, custom dessert bars, interactive hosts, and memorable family celebrations for every age.",
    },
    {
      value: "Waterfront & Ferry",
      title: "Waterfront & Ferry",
      image: "img/gallery4.jpg",
      description:
        "Scenic lakeside, yacht, and waterfront soirées with weather-ready staging and ambient lighting.",
    },
    {
      value: "Festival Event",
      title: "Festival Event",
      image: "img/gallery5.jpg",
      description:
        "Cultural carnivals, festive melas, artisan stalls, crowd management, and vibrant stage showcases.",
    },
    {
      value: "Sports Event",
      title: "Sports Event",
      image: "img/gallery6.jpg",
      description:
        "Corporate tournaments, marathons, trophy ceremonies, scoreboard production, and athlete logistics.",
    },
    {
      value: "Memorial Service",
      title: "Memorial Service",
      image: "img/gallery7.jpg",
      description:
        "Dignified, compassionate arrangements with serene floral tributes, seating, and end-to-end family support.",
    },
    {
      value: "Corporate Event",
      title: "Corporate Event",
      image: "img/gallery8.jpg",
      description:
        "Annual galas, product launches, conferences, and award nights tailored to reflect your brand.",
    },
    {
      value: "Concert",
      title: "Concert",
      image: "img/gallery9.jpg",
      description:
        "Concert-grade line-array sound, dynamic stage lighting, artist management, and ticketing support.",
    },
  ];

  const LEGACY_EVENT_MAP = {
    wedding: "Wedding Hall",
    "wedding hall": "Wedding Hall",
    reception: "Reception",
    birthday: "Birthday Party",
    "birthday party": "Birthday Party",
    ferry: "Waterfront & Ferry",
    "waterfront & ferry": "Waterfront & Ferry",
    festival: "Festival Event",
    "festival event": "Festival Event",
    sports: "Sports Event",
    "sports event": "Sports Event",
    cremation: "Memorial Service",
    "memorial service": "Memorial Service",
    corporate: "Corporate Event",
    "corporate event": "Corporate Event",
    concert: "Concert",
  };

  const LEGACY_PACKAGE_MAP = {
    basic: "Basic",
    "24999": "Basic",
    "₹24,999": "Basic",
    "$299": "Basic",
    prime: "Prime",
    "49999": "Prime",
    "₹49,999": "Prime",
    "$599": "Prime",
    luxury: "Luxury",
    "169999": "Luxury",
    "₹1,69,999": "Luxury",
    "$1999": "Luxury",
    ultra: "Ultra",
    "249999": "Ultra",
    "₹2,49,999": "Ultra",
    "$2999": "Ultra",
  };

  const CITIES = [
    "Bengaluru",
    "Hyderabad",
    "Delhi",
    "Kolkata",
    "Chennai",
    "Mumbai",
    "Pune",
    "Other",
  ];

  const STORAGE_KEYS = {
    users: "echo_users_v1",
    session: "echo_session_v1",
    bookings: "echo_bookings_v1",
    messages: "echo_messages_v1",
  };

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  function formatINR(amount) {
    const num = Math.round(Number(amount) || 0);
    return inrFormatter.format(num);
  }

  function normalizePackage(raw) {
    if (!raw) return "";
    const key = String(raw).trim().toLowerCase();
    return LEGACY_PACKAGE_MAP[key] || (PACKAGES[raw] ? raw : "");
  }

  function normalizeEvent(raw) {
    if (!raw) return "";
    const key = String(raw).trim().toLowerCase();
    if (LEGACY_EVENT_MAP[key]) return LEGACY_EVENT_MAP[key];
    const matched = EVENT_CATEGORIES.find(
      (item) => item.value.toLowerCase() === key
    );
    return matched ? matched.value : String(raw).trim();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }

  function parseYmdDate(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const [y, m, d] = str.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d
    ) {
      return null;
    }
    return dt;
  }

  function calculateEstimate({ startingDate, endingDate, guestRange, packageTier }) {
    const tier = normalizePackage(packageTier);
    const pkg = PACKAGES[tier];
    const baseAmount = pkg ? pkg.price : 0;
    const guestTier = GUEST_TIERS[guestRange];
    const guestAddon = guestTier ? guestTier.addon : 0;

    const startDt = parseYmdDate(startingDate);
    const endDt = parseYmdDate(endingDate);
    let daysCount = 1;
    let validDates = true;

    if (startDt && endDt) {
      if (endDt < startDt) {
        validDates = false;
      } else {
        daysCount = Math.max(1, Math.round((endDt - startDt) / 86400000) + 1);
      }
    }

    const extraDaysAmount =
      baseAmount > 0 && daysCount > 1
        ? Math.round(baseAmount * 0.4 * (daysCount - 1))
        : 0;
    const subtotal = baseAmount > 0 ? baseAmount + extraDaysAmount + guestAddon : 0;
    const gstAmount = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + gstAmount;

    return {
      packageTier: tier,
      validDates,
      daysCount,
      baseAmount,
      extraDaysAmount,
      guestAddon,
      subtotal,
      gstAmount,
      totalAmount,
    };
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function hashPassword(password) {
    const input = String(password || "");
    if (global.crypto && global.crypto.subtle && global.TextEncoder) {
      const data = new TextEncoder().encode("echo-events-salt:" + input);
      const digest = await global.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fnv1a-" + (h >>> 0).toString(16);
  }

  let phpSupportPromise = null;

  async function detectPhpBackend() {
    if (!phpSupportPromise) {
      phpSupportPromise = (async () => {
        try {
          const res = await fetch("session.php", {
            headers: { Accept: "application/json" },
            credentials: "same-origin",
          });
          const ct = (res.headers.get("content-type") || "").toLowerCase();
          const text = await res.text();
          const trimmed = text.trim();
          if (
            !res.ok ||
            !ct.includes("application/json") ||
            trimmed.startsWith("<") ||
            trimmed.startsWith("<?php")
          ) {
            return { available: false, sessionData: null };
          }
          const data = JSON.parse(trimmed);
          return { available: true, sessionData: data };
        } catch {
          return { available: false, sessionData: null };
        }
      })();
    }
    return phpSupportPromise;
  }

  async function tryPhpJson(url, options = {}) {
    const backend = await detectPhpBackend();
    if (!backend.available) {
      return { phpUnavailable: true };
    }
    try {
      const headers = Object.assign(
        { Accept: "application/json" },
        options.headers || {}
      );
      const res = await fetch(url, Object.assign({}, options, {
        headers,
        credentials: "same-origin",
      }));
      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      const text = await res.text();
      const trimmed = text.trim();

      if (
        !contentType.includes("application/json") ||
        trimmed.startsWith("<") ||
        trimmed.startsWith("<?php")
      ) {
        return { phpUnavailable: true };
      }

      const data = JSON.parse(trimmed);
      return { phpUnavailable: false, status: res.status, data };
    } catch {
      return { phpUnavailable: true };
    }
  }

  function showToast(message, type = "info") {
    let container = document.getElementById("echoToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "echoToastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const icon =
      type === "success"
        ? "fa-circle-check"
        : type === "error"
        ? "fa-circle-exclamation"
        : "fa-circle-info";

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(
      message
    )}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      setTimeout(() => toast.remove(), 220);
    }, 3600);
  }

  const EchoAPI = {
    async getSession() {
      const backend = await detectPhpBackend();
      if (backend.available && backend.sessionData && backend.sessionData.ok) {
        if (backend.sessionData.authenticated && backend.sessionData.user) {
          writeStorage(STORAGE_KEYS.session, backend.sessionData.user);
        }
        return {
          mode: "php",
          authenticated: Boolean(backend.sessionData.authenticated),
          user: backend.sessionData.user || null,
        };
      }

      const localUser = readStorage(STORAGE_KEYS.session, null);
      return {
        mode: "static",
        authenticated: Boolean(localUser),
        user: localUser,
      };
    },

    async registerUser({ name, email, password, confirmPassword }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanName =
        String(name || "").trim() || cleanEmail.split("@")[0] || "Guest";

      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (String(password || "").length < 6) {
        return {
          ok: false,
          error: "Password must be at least 6 characters long.",
        };
      }
      if (password !== confirmPassword) {
        return {
          ok: false,
          error: "Password and confirm password do not match.",
        };
      }

      const phpRes = await tryPhpJson("register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
          confirm_password: confirmPassword,
        }),
      });

      if (!phpRes.phpUnavailable) {
        if (phpRes.data && phpRes.data.ok && phpRes.data.user) {
          writeStorage(STORAGE_KEYS.session, phpRes.data.user);
        }
        return phpRes.data || { ok: false, error: "Registration failed." };
      }

      const users = readStorage(STORAGE_KEYS.users, []);
      if (users.some((u) => u.email === cleanEmail)) {
        return {
          ok: false,
          error: "An account with this email already exists. Please log in.",
        };
      }

      const passwordHash = await hashPassword(password);
      const newUser = {
        id: "USR-" + Date.now(),
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      writeStorage(STORAGE_KEYS.users, users);

      const sessionUser = { id: newUser.id, name: cleanName, email: cleanEmail };
      writeStorage(STORAGE_KEYS.session, sessionUser);
      return { ok: true, user: sessionUser, message: "Account created successfully." };
    },

    async loginUser({ email, password }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!isValidEmail(cleanEmail) || !password) {
        return { ok: false, error: "Please enter a valid email and password." };
      }

      const phpRes = await tryPhpJson("login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      if (!phpRes.phpUnavailable) {
        if (phpRes.data && phpRes.data.ok && phpRes.data.user) {
          writeStorage(STORAGE_KEYS.session, phpRes.data.user);
        }
        return phpRes.data || { ok: false, error: "Login failed." };
      }

      const users = readStorage(STORAGE_KEYS.users, []);
      const found = users.find((u) => u.email === cleanEmail);
      const passwordHash = await hashPassword(password);
      if (!found || found.passwordHash !== passwordHash) {
        return { ok: false, error: "Invalid email or password." };
      }

      const sessionUser = {
        id: found.id,
        name: found.name,
        email: found.email,
      };
      writeStorage(STORAGE_KEYS.session, sessionUser);
      return { ok: true, user: sessionUser, message: "Logged in successfully." };
    },

    async resetPassword({ email, newPassword }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: "Enter the email registered with your account." };
      }
      if (String(newPassword || "").length < 6) {
        return { ok: false, error: "New password must be at least 6 characters." };
      }

      const users = readStorage(STORAGE_KEYS.users, []);
      const idx = users.findIndex((u) => u.email === cleanEmail);
      if (idx === -1) {
        return {
          ok: false,
          error: "No local account found with that email address.",
        };
      }
      users[idx].passwordHash = await hashPassword(newPassword);
      writeStorage(STORAGE_KEYS.users, users);
      return { ok: true, message: "Password updated. You can now log in." };
    },

    async logoutUser() {
      await tryPhpJson("logout.php", { method: "POST" });
      try {
        localStorage.removeItem(STORAGE_KEYS.session);
      } catch {
        // Ignore
      }
      return { ok: true };
    },

    async createBooking(payload) {
      const name = String(payload.name || "").trim();
      const email = String(payload.email || "").trim().toLowerCase();
      const phone = String(payload.phone || "").trim();
      const city = String(payload.city || "Bengaluru").trim();
      const eventType = normalizeEvent(payload.events);
      const startingDate = String(payload.startingDate || "").trim();
      const endingDate = String(payload.endingDate || "").trim();
      const guestRange = String(payload.guestRange || "").trim();
      const packageTier = normalizePackage(payload.pricing);
      const notes = String(payload.notes || "").trim();

      if (!name) return { ok: false, error: "Please enter your full name." };
      if (!isValidEmail(email)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (!isValidPhone(phone)) {
        return {
          ok: false,
          error: "Please enter a valid 10-digit Indian or international phone number.",
        };
      }
      if (!eventType) return { ok: false, error: "Please select an event type." };
      if (!startingDate || !endingDate) {
        return { ok: false, error: "Please select both starting and ending dates." };
      }
      if (!GUEST_TIERS[guestRange]) {
        return { ok: false, error: "Please select the expected number of guests." };
      }
      if (!PACKAGES[packageTier]) {
        return { ok: false, error: "Please select a pricing package." };
      }

      const estimate = calculateEstimate({
        startingDate,
        endingDate,
        guestRange,
        packageTier,
      });

      if (!estimate.validDates) {
        return {
          ok: false,
          error: "Ending date cannot be earlier than the starting date.",
        };
      }

      const phpRes = await tryPhpJson("book.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          city,
          events: eventType,
          "starting-date": startingDate,
          "ending-date": endingDate,
          no_of_people: guestRange,
          pricing: packageTier,
          notes,
        }),
      });

      if (!phpRes.phpUnavailable && phpRes.data) {
        if (phpRes.data.ok && phpRes.data.booking) {
          const existing = readStorage(STORAGE_KEYS.bookings, []);
          existing.unshift(phpRes.data.booking);
          writeStorage(STORAGE_KEYS.bookings, existing);
        }
        return phpRes.data;
      }

      const rand = Math.floor(1000 + Math.random() * 9000);
      const booking = {
        id: `ECHO-${new Date().getFullYear()}-${rand}`,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        city,
        eventType,
        startingDate,
        endingDate,
        guestRange,
        packageTier,
        baseAmount: estimate.baseAmount,
        daysCount: estimate.daysCount,
        extraDaysAmount: estimate.extraDaysAmount,
        guestAddon: estimate.guestAddon,
        gstAmount: estimate.gstAmount,
        totalAmount: estimate.totalAmount,
        notes,
        status: "Confirmed",
        createdAt: new Date().toISOString(),
      };

      const existing = readStorage(STORAGE_KEYS.bookings, []);
      existing.unshift(booking);
      writeStorage(STORAGE_KEYS.bookings, existing);

      return { ok: true, booking };
    },

    async getBookings() {
      const phpRes = await tryPhpJson("bookings.php");
      if (!phpRes.phpUnavailable && phpRes.data && phpRes.data.ok) {
        return phpRes.data.bookings || [];
      }

      const session = readStorage(STORAGE_KEYS.session, null);
      const all = readStorage(STORAGE_KEYS.bookings, []);
      if (!session) return all;
      const filtered = all.filter(
        (b) =>
          !b.customerEmail ||
          b.customerEmail.toLowerCase() === session.email.toLowerCase()
      );
      return filtered.length ? filtered : all;
    },

    async getBookingById(id) {
      if (!id) return null;
      const phpRes = await tryPhpJson(
        `bookings.php?id=${encodeURIComponent(id)}`
      );
      if (!phpRes.phpUnavailable && phpRes.data && phpRes.data.ok) {
        return phpRes.data.booking;
      }
      const all = readStorage(STORAGE_KEYS.bookings, []);
      return all.find((b) => b.id === id) || null;
    },

    async cancelBooking(id) {
      const phpRes = await tryPhpJson("bookings.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", id }),
      });
      const all = readStorage(STORAGE_KEYS.bookings, []);
      const idx = all.findIndex((b) => b.id === id);
      if (idx !== -1) {
        all[idx].status = "Cancelled";
        writeStorage(STORAGE_KEYS.bookings, all);
      }
      if (!phpRes.phpUnavailable && phpRes.data) {
        return phpRes.data;
      }
      return { ok: idx !== -1 };
    },

    async sendContactMessage({ name, email, phone, subject, message }) {
      const cleanName = String(name || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanPhone = String(phone || "").trim();
      const cleanSubject = String(subject || "").trim();
      const cleanMessage = String(message || "").trim();

      if (!cleanName) return { ok: false, error: "Please enter your name." };
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (cleanPhone && !isValidPhone(cleanPhone)) {
        return { ok: false, error: "Please enter a valid phone number." };
      }
      if (!cleanSubject) return { ok: false, error: "Please enter a subject." };
      if (cleanMessage.length < 5) {
        return {
          ok: false,
          error: "Please enter a brief message (at least 5 characters).",
        };
      }

      const phpRes = await tryPhpJson("contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });

      if (!phpRes.phpUnavailable && phpRes.data) {
        return phpRes.data;
      }

      const messages = readStorage(STORAGE_KEYS.messages, []);
      const entry = {
        id: "MSG-" + Date.now(),
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
        createdAt: new Date().toISOString(),
      };
      messages.unshift(entry);
      writeStorage(STORAGE_KEYS.messages, messages);

      return {
        ok: true,
        id: entry.id,
        message:
          "Thank you! Your inquiry has been received. Our event team will reach out shortly.",
      };
    },
  };

  function setupBookingWidget({
    formEl,
    alertEl,
    quoteIds,
    onSuccess,
  }) {
    if (!formEl) return null;

    const nameInput = formEl.querySelector('[name="name"]');
    const emailInput = formEl.querySelector('[name="email"]');
    const phoneInput = formEl.querySelector('[name="phone"]');
    const citySelect = formEl.querySelector('[name="city"]');
    const startInput = formEl.querySelector('[name="starting-date"]');
    const endInput = formEl.querySelector('[name="ending-date"]');
    const eventSelect = formEl.querySelector('[name="events"]');
    const guestsSelect = formEl.querySelector('[name="no_of_people"]');
    const pricingSelect = formEl.querySelector('[name="pricing"]');
    const notesInput = formEl.querySelector('[name="notes"]');
    const submitBtn = formEl.querySelector('button[type="submit"]');

    let startPicker = null;
    let endPicker = null;

    function updateQuote() {
      const est = calculateEstimate({
        startingDate: startInput.value,
        endingDate: endInput.value,
        guestRange: guestsSelect.value,
        packageTier: pricingSelect.value,
      });

      const el = (id) => document.getElementById(id);
      if (el(quoteIds.base)) {
        el(quoteIds.base).textContent = est.baseAmount
          ? formatINR(est.baseAmount)
          : "₹0";
      }
      if (el(quoteIds.daysLabel)) {
        el(quoteIds.daysLabel).textContent =
          est.daysCount > 1
            ? `Extra Days (${est.daysCount - 1} × 40%)`
            : "Duration (1 Day Included)";
      }
      if (el(quoteIds.daysAmount)) {
        el(quoteIds.daysAmount).textContent = formatINR(est.extraDaysAmount);
      }
      if (el(quoteIds.guestsAmount)) {
        el(quoteIds.guestsAmount).textContent = formatINR(est.guestAddon);
      }
      if (el(quoteIds.gst)) {
        el(quoteIds.gst).textContent = formatINR(est.gstAmount);
      }
      if (el(quoteIds.total)) {
        el(quoteIds.total).textContent = formatINR(est.totalAmount);
      }
    }

    function showAlert(msg, type = "error") {
      if (!alertEl) return;
      alertEl.textContent = msg;
      alertEl.className = `form-alert show ${type}`;
    }

    function clearAlert() {
      if (!alertEl) return;
      alertEl.textContent = "";
      alertEl.className = "form-alert";
    }

    if (typeof global.flatpickr === "function") {
      endPicker = global.flatpickr(endInput, {
        dateFormat: "Y-m-d",
        minDate: "today",
        onChange: updateQuote,
      });
      startPicker = global.flatpickr(startInput, {
        dateFormat: "Y-m-d",
        minDate: "today",
        onChange: function (selectedDates, dateStr) {
          if (endPicker) {
            endPicker.set("minDate", dateStr || "today");
            if (endInput.value && dateStr && endInput.value < dateStr) {
              endPicker.setDate(dateStr, true);
            }
          }
          updateQuote();
        },
      });
    } else {
      startInput.addEventListener("change", updateQuote);
      endInput.addEventListener("change", updateQuote);
    }

    [eventSelect, guestsSelect, pricingSelect].forEach((sel) => {
      if (sel) sel.addEventListener("change", updateQuote);
    });

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAlert();

      const origText = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML =
          '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
      }

      const res = await EchoAPI.createBooking({
        name: nameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        city: citySelect ? citySelect.value : "Bengaluru",
        events: eventSelect.value,
        startingDate: startInput.value,
        endingDate: endInput.value,
        guestRange: guestsSelect.value,
        pricing: pricingSelect.value,
        notes: notesInput ? notesInput.value : "",
      });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }

      if (!res.ok) {
        showAlert(res.error || "Please check all booking fields.", "error");
        return;
      }

      showToast(`Booking ${res.booking.id} confirmed!`, "success");
      if (typeof onSuccess === "function") {
        onSuccess(res.booking);
      } else {
        const params = new URLSearchParams({
          id: res.booking.id,
        });
        window.location.href = `confirmation.html?${params.toString()}`;
      }
    });

    updateQuote();

    return {
      prefill({ name, email, event, packageTier, city }) {
        clearAlert();
        if (name && nameInput && !nameInput.value) nameInput.value = name;
        if (email && emailInput && !emailInput.value) emailInput.value = email;
        if (event && eventSelect) {
          const normalizedEv = normalizeEvent(event);
          if (normalizedEv) eventSelect.value = normalizedEv;
        }
        if (packageTier && pricingSelect) {
          const normalizedPkg = normalizePackage(packageTier);
          if (normalizedPkg) pricingSelect.value = normalizedPkg;
        }
        if (city && citySelect) {
          const match = CITIES.find(
            (c) => c.toLowerCase() === String(city).toLowerCase()
          );
          if (match) citySelect.value = match;
        }
        updateQuote();
      },
      setDates(start, end) {
        if (startPicker && start) startPicker.setDate(start, true);
        if (endPicker && end) endPicker.setDate(end, true);
        updateQuote();
      },
      updateQuote,
    };
  }

  global.EchoCore = {
    PACKAGES,
    GUEST_TIERS,
    EVENT_CATEGORIES,
    CITIES,
    formatINR,
    normalizePackage,
    normalizeEvent,
    escapeHtml,
    isValidEmail,
    isValidPhone,
    calculateEstimate,
    showToast,
    EchoAPI,
    setupBookingWidget,
  };
})(window);
