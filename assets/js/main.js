/* Son's Auto: progressive enhancement only. Every page works without JS.
   Hours come from <script id="hours-data"> which the generator writes from site-src/business.json. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* Today's hours + open-now badge (shop time zone, not the visitor's) */
  var dataEl = document.getElementById("hours-data");
  if (dataEl) {
    try {
      var cfg = JSON.parse(dataEl.textContent);
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: cfg.tz, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ""; };
      var day = get("weekday"), now = parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10);
      var toMin = function (s) { var a = s.split(":"); return +a[0] * 60 + +a[1]; };
      var fmt = function (s) { var a = s.split(":"), h = +a[0], m = +a[1]; if (h === 12 && m === 0) return "noon"; return (h % 12 || 12) + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (h < 12 ? " AM" : " PM"); };
      var span = cfg.hours[day];
      var open = !!span && now >= toMin(span[0]) && now < toMin(span[1]);
      var label = span ? "Today " + fmt(span[0]) + "–" + fmt(span[1]) : "Closed today";
      document.querySelectorAll("#today-hours, [data-today]").forEach(function (el) {
        var text = el.querySelector(".today-text"), badge = el.querySelector(".open-badge");
        if (text) text.textContent = label;
        if (badge) { badge.textContent = open ? "Open now" : "Closed now"; badge.className = "open-badge " + (open ? "is-open" : "is-closed"); badge.hidden = false; }
      });
      document.querySelectorAll('.hours-table [data-day="' + day + '"]').forEach(function (tr) { tr.classList.add("is-today"); tr.setAttribute("aria-current", "date"); });
    } catch (e) { /* keep static hours */ }
  }

  /* Header shadow once the page scrolls */
  var hdr = document.querySelector(".site-header");
  if (hdr) { var onS = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 8); }; onS(); window.addEventListener("scroll", onS, { passive: true }); }

  /* Gentle reveal on scroll (skipped when the user prefers reduced motion) */
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".bento-cell, .svc-row, .features li, .split-copy, .faq-list, .facts, .steps li, .review-card, .cta-panel").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* Mobile navigation: aria-expanded, Esc to close, focus trap while open */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");
  if (toggle && nav) {
    var isOpen = function () { return toggle.getAttribute("aria-expanded") === "true"; };
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      root.classList.toggle("nav-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(!isOpen()); if (isOpen()) { var f = nav.querySelector("a"); if (f) f.focus(); } });
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { setOpen(false); toggle.focus(); return; }
      if (e.key === "Tab") {
        var els = [toggle].concat([].slice.call(nav.querySelectorAll("a")));
        var first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (mq) { if (mq.matches) setOpen(false); });
  }

  /* Appointment form (only present when form_enabled is true in business.json) */
  var form = document.getElementById("appt-form");
  if (form) {
    form.setAttribute("novalidate", "");
    var showError = function (field, msg) {
      var err = document.getElementById(field.id + "-error");
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) { err.textContent = msg || ""; err.hidden = !msg; }
    };
    var check = function (f) {
      var v = f.value.trim(), msg = "";
      if (!v) msg = "Please fill in this field.";
      else if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Please enter a valid email address.";
      else if (f.type === "tel" && v.replace(/\D/g, "").length < 10) msg = "Please enter a 10-digit phone number.";
      showError(f, msg); return !msg;
    };
    form.querySelectorAll("[required]").forEach(function (f) { f.addEventListener("blur", function () { if (f.value) check(f); }); });
    form.addEventListener("submit", function (e) {
      var firstBad = null;
      form.querySelectorAll("[required]").forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
      if (firstBad) { e.preventDefault(); firstBad.focus(); return; }
      var hp = form.querySelector(".hp-field input");
      if (hp && hp.value) { e.preventDefault(); return; }
      // No backend yet ([CONFIRM] open question 4): nothing is sent; go to the thank-you page for review.
      if (!form.getAttribute("data-endpoint-live")) { e.preventDefault(); window.location.href = form.getAttribute("data-thanks"); }
    });
  }

  /* Thank-you page: move focus to the H1 */
  var ty = document.querySelector("[data-focus-on-load]");
  if (ty) ty.focus();
})();
