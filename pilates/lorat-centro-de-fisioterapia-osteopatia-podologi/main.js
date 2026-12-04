(function () {
  "use strict";
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function safe(fn, n) { try { fn(); } catch (e) { console.warn("[" + n + "] failed:", e); } }

  // Header: solid after hero, hides on scroll down, shows on scroll up
  function initHeader() {
    var h = $("[data-header]"); if (!h) return;
    var last = 0;
    function on() {
      var y = window.scrollY;
      h.classList.toggle("is-solid", y > 60);
      h.classList.toggle("is-hidden", y > 400 && y > last && !document.body.classList.contains("menu-open"));
      last = y;
    }
    on(); window.addEventListener("scroll", on, { passive: true });
  }

  function initMenu() {
    var btn = $("[data-menu-btn]"), menu = $("[data-menu]"); if (!btn || !menu) return;
    function set(open) {
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () { set(!document.body.classList.contains("menu-open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  }

  function initReveals() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { $$("[data-reveal]:not(.is-in)").forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add("is-in"); }); }, 2500);
  }

  // One rAF loop for parallax (max ~40px shift)
  function initParallax() {
    var els = $$("[data-speed]"); if (!els.length) return;
    var ticking = false;
    function frame() {
      var vh = innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        var s = parseFloat(el.getAttribute("data-speed")) || 0.1;
        el.style.transform = "translate3d(0," + Math.max(-40, Math.min(40, -p * s * 100)) + "px,0)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  function initMagnetic() {
    if (!fine) return;
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * .22 + "px," + (e.clientY - r.top - r.height / 2) * .3 + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  function initTilt() {
    if (!fine) return;
    $$("[data-tilt]").forEach(function (el) {
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        el.style.setProperty("--rx", (-y * 5) + "deg"); el.style.setProperty("--ry", (x * 5) + "deg");
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  function initReviews() {
    var box = $("[data-reviews]"); if (!box) return;
    var slides = $$("[data-slide]", box), dots = $$("[data-dot]", box); if (slides.length < 2) return;
    var i = 0, t;
    function show(n) { i = (n + slides.length) % slides.length; slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); }); dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); }); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); restart(); }); });
    var prev = $("[data-prev]", box), next = $("[data-next]", box);
    if (prev) prev.addEventListener("click", function () { show(i - 1); restart(); });
    if (next) next.addEventListener("click", function () { show(i + 1); restart(); });
    function restart() { clearInterval(t); if (!reduced) t = setInterval(function () { show(i + 1); }, 7000); }
    show(0); restart();
  }

  // Newsletter: demo only — nothing is sent anywhere
  function initForm() {
    var f = $("[data-newsletter]"); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("[data-form-msg]", f);
      f.classList.add("is-done");
      if (msg) msg.textContent = "Esto es una maqueta: en la web final este formulario funcionará de verdad. No se ha enviado nada.";
    });
  }

  function initYear() { $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); }); }

  function boot() {
    safe(initHeader, "header"); safe(initMenu, "menu"); safe(initReveals, "reveals"); safe(initParallax, "parallax");
    safe(initMagnetic, "magnetic"); safe(initTilt, "tilt"); safe(initReviews, "reviews"); safe(initForm, "form"); safe(initYear, "year");
    document.documentElement.classList.add("is-ready");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
