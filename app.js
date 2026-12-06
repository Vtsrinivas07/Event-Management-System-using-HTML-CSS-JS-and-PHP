(function () {
  "use strict";

  const {
    EVENT_CATEGORIES,
    EchoAPI,
    formatINR,
    escapeHtml,
    showToast,
    setupBookingWidget,
  } = window.EchoCore;

  // Mobile Menu Toggle
  const menuBtn = document.getElementById("menu-bars");
  const navbar = document.querySelector(".navbar");

  function closeMobileMenu() {
    if (menuBtn) menuBtn.classList.remove("fa-times");
    if (navbar) navbar.classList.remove("active");
  }

  if (menuBtn && navbar) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      menuBtn.classList.toggle("fa-times");
      navbar.classList.toggle("active");
    });

    navbar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (e) => {
      if (!navbar.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  window.addEventListener("scroll", closeMobileMenu, { passive: true });

  // Swiper Sliders
  if (typeof Swiper === "function") {
    new Swiper(".home-slider", {
      effect: "coverflow",
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: "auto",
      coverflowEffect: {
        rotate: 0,
        stretch: 0,
        depth: 100,
        modifier: 2,
        slideShadows: true,
      },
      loop: true,
      autoplay: {
        delay: 3200,
        disableOnInteraction: false,
      },
      pagination: {
        el: ".home-slider .swiper-pagination",
        clickable: true,
      },
      navigation: {
        nextEl: ".home-slider .swiper-button-next",
        prevEl: ".home-slider .swiper-button-prev",
      },
    });

    new Swiper(".review-slider", {
      slidesPerView: 1,
      grabCursor: true,
      loop: true,
      spaceBetween: 20,
      breakpoints: {
        0: { slidesPerView: 1 },
        700: { slidesPerView: 2 },
        1050: { slidesPerView: 3 },
      },
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
      },
      pagination: {
        el: ".review-slider .swiper-pagination",
        clickable: true,
      },
    });
  }

  // Modals Helpers
  const bookModal = document.getElementById("bookform");
  const lightboxModal = document.getElementById("galleryLightbox");
  const myBookingsModal = document.getElementById("myBookingsModal");

  let currentUser = null;

  const modalBookingWidget = setupBookingWidget({
    formEl: document.getElementById("bookingForm"),
    alertEl: document.getElementById("bookingFormAlert"),
    quoteIds: {
      base: "modalQuoteBase",
      daysLabel: "modalQuoteDaysLabel",
      daysAmount: "modalQuoteDays",
      guestsAmount: "modalQuoteGuests",
      gst: "modalQuoteGst",
      total: "modalQuoteTotal",
    },
  });

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".modal-backdrop.open")) {
      document.body.style.overflow = "";
    }
  }

  window.booknowpopup = function (options = {}) {
    closeMobileMenu();
    if (modalBookingWidget) {
      modalBookingWidget.prefill({
        name: currentUser ? currentUser.name : "",
        email: currentUser ? currentUser.email : "",
        event: options.event || "",
        packageTier: options.packageTier || "",
        city: options.city || "",
      });
    }
    openModal(bookModal);
  };

  window.popupclose = function () {
    closeModal(bookModal);
  };

  [bookModal, lightboxModal, myBookingsModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(bookModal);
      closeModal(lightboxModal);
      closeModal(myBookingsModal);
      closeMobileMenu();
    }
  });

  // Gallery Lightbox & Event Quick Book
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxBookBtn = document.getElementById("lightboxBookBtn");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");

  let activeGalleryEvent = "";

  document.querySelectorAll(".gallery .box[data-event]").forEach((card) => {
    const eventName = card.getAttribute("data-event");
    const cat = EVENT_CATEGORIES.find((c) => c.value === eventName);

    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-quick-book]")) {
        e.stopPropagation();
        window.booknowpopup({ event: eventName });
        return;
      }
      if (!cat) return;
      activeGalleryEvent = cat.value;
      if (lightboxImg) {
        lightboxImg.src = cat.image;
        lightboxImg.alt = cat.title;
      }
      if (lightboxTitle) lightboxTitle.textContent = cat.title;
      if (lightboxDesc) lightboxDesc.textContent = cat.description;
      openModal(lightboxModal);
    });
  });

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", () => closeModal(lightboxModal));
  }
  if (lightboxBookBtn) {
    lightboxBookBtn.addEventListener("click", () => {
      closeModal(lightboxModal);
      window.booknowpopup({ event: activeGalleryEvent });
    });
  }

  // Footer Branch Links -> Open Booking Modal with City pre-selected
  document.querySelectorAll("[data-branch-city]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const city = link.getAttribute("data-branch-city");
      window.booknowpopup({ city });
    });
  });

  // Auth State & My Bookings Drawer
  const navAuthGroup = document.getElementById("navAuthGroup");
  const bookingsListEl = document.getElementById("myBookingsList");
  const myBookingsCloseBtn = document.getElementById("myBookingsCloseBtn");

  if (myBookingsCloseBtn) {
    myBookingsCloseBtn.addEventListener("click", () =>
      closeModal(myBookingsModal)
    );
  }

  async function renderMyBookings() {
    if (!bookingsListEl) return;
    bookingsListEl.innerHTML =
      '<p style="color: var(--text-muted); font-size: 1.45rem;">Loading bookings...</p>';
    const list = await EchoAPI.getBookings();

    if (!list.length) {
      bookingsListEl.innerHTML = `
        <div style="text-align: center; padding: 2.4rem 1rem;">
          <p style="color: var(--text-muted); font-size: 1.5rem; margin-bottom: 1.5rem;">
            You have no event bookings yet.
          </p>
          <button type="button" class="btn" id="emptyBookingsCta">Book Your First Event</button>
        </div>
      `;
      const cta = document.getElementById("emptyBookingsCta");
      if (cta) {
        cta.addEventListener("click", () => {
          closeModal(myBookingsModal);
          window.booknowpopup();
        });
      }
      return;
    }

    bookingsListEl.innerHTML = list
      .map((b) => {
        const badgeClass =
          b.status === "Cancelled" ? "cancelled" : "confirmed";
        const cancelBtn =
          b.status !== "Cancelled"
            ? `<button type="button" class="btn btn-sm btn-danger" data-cancel-booking="${escapeHtml(
                b.id
              )}">Cancel</button>`
            : "";
        return `
          <div class="booking-item">
            <div class="booking-item-top">
              <span class="booking-ref">${escapeHtml(b.id)}</span>
              <span class="status-badge ${badgeClass}">${escapeHtml(
          b.status
        )}</span>
            </div>
            <div class="booking-meta">
              <span><strong>Event:</strong> ${escapeHtml(b.eventType)}</span>
              <span><strong>Package:</strong> ${escapeHtml(
                b.packageTier
              )}</span>
              <span><strong>Dates:</strong> ${escapeHtml(
                b.startingDate
              )} to ${escapeHtml(b.endingDate)}</span>
              <span><strong>Total (INR):</strong> ${escapeHtml(
                formatINR(b.totalAmount)
              )}</span>
            </div>
            <div class="booking-item-actions">
              <a class="btn btn-sm" href="confirmation.html?id=${encodeURIComponent(
                b.id
              )}">View Receipt</a>
              ${cancelBtn}
            </div>
          </div>
        `;
      })
      .join("");

    bookingsListEl.querySelectorAll("[data-cancel-booking]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-cancel-booking");
        btn.disabled = true;
        const res = await EchoAPI.cancelBooking(id);
        if (res.ok) {
          showToast(`Booking ${id} cancelled.`, "info");
          renderMyBookings();
        } else {
          showToast("Unable to cancel booking.", "error");
          btn.disabled = false;
        }
      });
    });
  }

  function renderAuthHeader(session) {
    currentUser = session.authenticated ? session.user : null;
    if (!navAuthGroup) return;

    if (currentUser) {
      const displayName = escapeHtml(currentUser.name || currentUser.email);
      navAuthGroup.innerHTML = `
        <span class="nav-user-pill" title="${escapeHtml(currentUser.email)}">
          <i class="fa-solid fa-user-check"></i> ${displayName}
        </span>
        <button type="button" class="btn btn-ghost btn-sm" id="myBookingsBtn">
          <i class="fa-solid fa-calendar-check"></i> My Bookings
        </button>
        <button type="button" class="btn btn-sm" id="logoutBtn">Logout</button>
      `;

      document
        .getElementById("myBookingsBtn")
        .addEventListener("click", () => {
          closeMobileMenu();
          openModal(myBookingsModal);
          renderMyBookings();
        });

      document
        .getElementById("logoutBtn")
        .addEventListener("click", async () => {
          await EchoAPI.logoutUser();
          showToast("Logged out successfully.", "info");
          renderAuthHeader({ authenticated: false, user: null });
        });

      const contactForm = document.getElementById("contactForm");
      if (contactForm) {
        const cName = contactForm.querySelector('[name="name"]');
        const cEmail = contactForm.querySelector('[name="email"]');
        if (cName && !cName.value) cName.value = currentUser.name || "";
        if (cEmail && !cEmail.value) cEmail.value = currentUser.email || "";
      }
    } else {
      navAuthGroup.innerHTML = `
        <button type="button" class="btn btn-ghost btn-sm" id="myBookingsBtn">
          <i class="fa-solid fa-calendar-check"></i> My Bookings
        </button>
        <a href="login.html" class="btn btn-sm" id="SignUpa">SignUp / LogIn</a>
      `;
      document
        .getElementById("myBookingsBtn")
        .addEventListener("click", () => {
          closeMobileMenu();
          openModal(myBookingsModal);
          renderMyBookings();
        });
    }
  }

  // Contact Form Submission
  const contactForm = document.getElementById("contactForm");
  const contactAlert = document.getElementById("contactFormAlert");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (contactAlert) contactAlert.className = "form-alert";

      const btn = contactForm.querySelector('button[type="submit"]');
      const origHtml = btn ? btn.innerHTML : "";
      if (btn) {
        btn.disabled = true;
        btn.innerHTML =
          '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      }

      const res = await EchoAPI.sendContactMessage({
        name: contactForm.querySelector('[name="name"]').value,
        email: contactForm.querySelector('[name="email"]').value,
        phone: contactForm.querySelector('[name="phone"]').value,
        subject: contactForm.querySelector('[name="subject"]').value,
        message: contactForm.querySelector('[name="message"]').value,
      });

      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }

      if (!res.ok) {
        if (contactAlert) {
          contactAlert.textContent = res.error || "Unable to send message.";
          contactAlert.className = "form-alert show error";
        }
        return;
      }

      contactForm.reset();
      if (contactAlert) {
        contactAlert.textContent = res.message;
        contactAlert.className = "form-alert show success";
      }
      showToast("Inquiry sent successfully!", "success");
    });
  }

  // Check URL triggers (?book=1 or ?contact=sent)
  const urlParams = new URLSearchParams(window.location.search);
  EchoAPI.getSession().then((session) => {
    renderAuthHeader(session);
    if (urlParams.get("book") === "1") {
      window.booknowpopup({
        event: urlParams.get("event") || "",
        packageTier: urlParams.get("package") || "",
        city: urlParams.get("city") || "",
      });
    }
  });
})();
