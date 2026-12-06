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
});
