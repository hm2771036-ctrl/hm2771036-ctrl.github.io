window.addEventListener("load", function () {
  var menu = document.getElementById("sideMenu");
  var menuBtn = document.getElementById("menuBtn");
  var closeBtn = document.getElementById("closeBtn");
  var overlay = document.getElementById("menuOverlay");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "menuOverlay";
    overlay.className = "menu-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
  }

  function openMenu() {
    if (!menu) return;
    menu.classList.add("open");
    overlay.classList.add("open");
    document.body.classList.add("menu-open");
    menu.setAttribute("aria-hidden", "false");
    overlay.setAttribute("aria-hidden", "false");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    overlay.classList.remove("open");
    document.body.classList.remove("menu-open");
    menu.setAttribute("aria-hidden", "true");
    overlay.setAttribute("aria-hidden", "true");
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      menu.classList.contains("open") ? closeMenu() : openMenu();
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);

  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu && menu.classList.contains("open")) {
      closeMenu();
    }
  });

  var currButtons = document.querySelectorAll(".curr-btn");
  var priceCells = document.querySelectorAll(".price-cell");

  currButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currButtons.forEach(function (item) { item.classList.remove("active"); });
      btn.classList.add("active");
      var region = btn.getAttribute("data-region");
      priceCells.forEach(function (cell) {
        cell.textContent = cell.getAttribute("data-" + region);
      });
    });
  });

  document.addEventListener("click", function (event) {
    var selectedCard = event.target.closest(".card, .service-card");
    document.querySelectorAll(".card.is-active, .service-card.is-active").forEach(function (card) {
      card.classList.remove("is-active");
    });
    if (selectedCard) selectedCard.classList.add("is-active");
  });

  var scrollTopBtn = document.getElementById("scrollTopBtn");
  var scrollDownBtn = document.getElementById("scrollDownBtn");

  function checkScroll() {
    var scrollPos = window.pageYOffset || document.documentElement.scrollTop || 0;
    var pageHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    var windowHeight = window.innerHeight || document.documentElement.clientHeight;

    if (scrollTopBtn) scrollTopBtn.classList.toggle("show", scrollPos > 200);
    if (scrollDownBtn) scrollDownBtn.classList.toggle("hide", scrollPos + windowHeight >= pageHeight - 50);
  }

  window.addEventListener("scroll", checkScroll);
  checkScroll();

  if (scrollTopBtn) {
    scrollTopBtn.onclick = function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  }

  if (scrollDownBtn) {
    scrollDownBtn.onclick = function () {
      var bottom = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      window.scrollTo({ top: bottom, behavior: "smooth" });
    };
  }

  var revealItems = document.querySelectorAll("section, .card, .pkg-card, .table-wrap, form");
  revealItems.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("active"); });
  }

  // ===== Booking form (sends through the Cloudflare Worker) =====
    // ===== Popup message =====
  var popup = document.createElement("div");
  popup.className = "popup-backdrop";
  popup.innerHTML =
    '<div class="popup-box" role="dialog" aria-live="polite">' +
    '<button type="button" class="popup-close" aria-label="Close">&times;</button>' +
    '<p class="popup-text"></p></div>';
  document.body.appendChild(popup);

  var popupBox = popup.querySelector(".popup-box");
  var popupText = popup.querySelector(".popup-text");

  function showPopup(message, isError) {
    popupText.textContent = message;
    popupBox.classList.toggle("error", !!isError);
    popup.classList.add("show");
  }

  function hidePopup() {
    popup.classList.remove("show");
  }

  popup.addEventListener("click", hidePopup);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") hidePopup();
  });

  // ===== Booking form (sends through the Cloudflare Worker) =====
  var bookingForm = document.getElementById("bookingForm");
  var formStatus = document.getElementById("formStatus");

  if (bookingForm) {
    var submitBtn = bookingForm.querySelector("button[type='submit']");

    bookingForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;

      if (formStatus) formStatus.textContent = "Sending...";
      if (submitBtn) submitBtn.disabled = true;

      var f = Object.fromEntries(new FormData(bookingForm));
      var data = {
        name: f.name,
        email: f.email,
        contact: f.email + " | WhatsApp: " + f.whatsapp,
        package: f.package,
        details: f.message,
        website: f["bot-field"]
          
      };

      try {
        var res = await fetch("https://booking-form.hassanmustapha216000.workers.dev", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error("failed");
        bookingForm.reset();
        if (formStatus) formStatus.textContent = "";
        showPopup("Your form has been submitted. Hassan will reach out to you soon.");
      } catch (err) {
        if (formStatus) formStatus.textContent = "";
        showPopup("Something went wrong. Please try again or message me on LinkedIn.", true);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
