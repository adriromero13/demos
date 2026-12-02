(function () {
  "use strict";
  var data = window.__BRAND__ || {};
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); } }

  function initSplash() {
    var sp = $("[data-splash]"); if (!sp) return;
    var hide = function () { sp.classList.add("is-out"); };
    if (document.readyState === "complete") setTimeout(hide, 500);
    else window.addEventListener("load", function () { setTimeout(hide, 350); });
    setTimeout(hide, 3500);
  }

  function initNav() {
    var nav = $("[data-nav]"); if (!nav) return;
    var on = function () { nav.classList.toggle("is-solid", window.scrollY > 40); };
    on(); window.addEventListener("scroll", on, { passive: true });
  }

  function initReveals() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-revealed"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-revealed"); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (e, i) { e.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(e); });
    setTimeout(function () { $$("[data-reveal]:not(.is-revealed)").forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add("is-revealed"); }); }, 2500);
  }

  function initTilt() {
    if (!fine) return;
    $$("[data-tilt]").forEach(function (el) {
      var max = parseFloat(el.getAttribute("data-tilt")) || 7;
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        el.style.transform = "perspective(900px) rotateX(" + (-y * max) + "deg) rotateY(" + (x * max) + "deg) translateY(-4px)";
        el.style.setProperty("--hx", (x + .5) * 100 + "%"); el.style.setProperty("--hy", (y + .5) * 100 + "%");
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  function initRotator() {
    var box = $("[data-rotator]"); if (!box) return;
    var items = $$("[data-slide]", box); if (items.length < 2) return;
    var dots = $$("[data-dot]", box), i = 0, t;
    function show(n) { i = (n + items.length) % items.length; items.forEach(function (s, k) { s.classList.toggle("is-active", k === i); }); dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); }); }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); restart(); }); });
    function restart() { clearInterval(t); if (!reduced) t = setInterval(function () { show(i + 1); }, 6500); }
    show(0); restart();
  }

  function initProgress() {
    var bar = $("[data-progress]"); if (!bar) return;
    var on = function () { var h = document.documentElement; var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); bar.style.transform = "scaleX(" + p + ")"; };
    on(); window.addEventListener("scroll", on, { passive: true });
  }

  function initMagnetic() {
    if (!fine) return;
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * .2 + "px," + (e.clientY - r.top - r.height / 2) * .2 + "px)"; });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  function initCoords() {
    var c = $("[data-coords]"); if (!c || !fine) return;
    c.hidden = true;
    window.addEventListener("pointermove", function (e) {
      c.hidden = false; c.textContent = "[" + e.clientX + ", " + e.clientY + "]";
      c.style.transform = "translate(" + (e.clientX + 16) + "px," + (e.clientY + 16) + "px)";
    }, { passive: true });
  }

  function initCounters() {
    var els = $$("[data-count]"); if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length, t0 = null;
        function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1200), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec).replace(".", ","); if (p < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  }

  function initYear() { $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); }); }

  function boot() {
    safe(initSplash, "splash"); safe(initNav, "nav"); safe(initReveals, "reveals"); safe(initTilt, "tilt");
    safe(initRotator, "rotator"); safe(initProgress, "progress"); safe(initMagnetic, "magnetic");
    safe(initCoords, "coords"); safe(initCounters, "counters"); safe(initYear, "year");
    document.documentElement.classList.add("is-ready");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
