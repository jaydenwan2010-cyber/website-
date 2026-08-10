/* FORMWORK — landing page behaviour
   Mobile nav, scroll reveals, stat counters, project filter, testimonials. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------ mobile nav */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var scrim = document.getElementById("scrim");

  function setNav(open) {
    nav.classList.toggle("is-open", open);
    scrim.classList.toggle("is-on", open);
    scrim.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (burger) {
    burger.addEventListener("click", function () {
      setNav(burger.getAttribute("aria-expanded") !== "true");
    });
    scrim.addEventListener("click", function () { setNav(false); });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
  }

  /* -------------------------------------------------------- sticky shadow */
  var masthead = document.querySelector(".masthead");
  var onScroll = function () {
    masthead.classList.toggle("is-stuck", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------------------------------- scroll reveals */
  var reveals = document.querySelectorAll(".reveal");

  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in-view"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------------------- stat counters */
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    if (reduced) { el.textContent = target; return; }
    var start = performance.now();
    var dur = 1400;
    (function tick(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (!("IntersectionObserver" in window)) {
    counters.forEach(countUp);
  } else {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ------------------------------------------------------ project filters */
  var filterBar = document.querySelector(".filters");
  var cards = Array.prototype.slice.call(document.querySelectorAll("#projGrid .card"));

  if (filterBar) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;

      filterBar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-selected", String(b === btn));
      });

      var want = btn.dataset.filter;
      cards.forEach(function (card) {
        var show = want === "all" || card.dataset.cat === want;
        card.classList.toggle("is-hidden", !show);
      });
    });
  }

  /* ------------------------------------------------------ testimonial slider */
  var track = document.getElementById("quoteTrack");
  var dotBar = document.getElementById("quoteDots");

  if (track && dotBar) {
    var slides = Array.prototype.slice.call(track.querySelectorAll(".slide"));
    var index = 0;
    var timer = null;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Testimonial " + (i + 1));
      dot.addEventListener("click", function () { go(i, true); });
      dotBar.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotBar.children);

    function go(i, manual) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle("is-on", n === index); });
      dots.forEach(function (d, n) { d.setAttribute("aria-current", String(n === index)); });
      if (manual) start();
    }

    function start() {
      if (reduced) return;
      clearInterval(timer);
      timer = setInterval(function () { go(index + 1); }, 6000);
    }

    go(0);
    start();

    track.addEventListener("mouseenter", function () { clearInterval(timer); });
    track.addEventListener("mouseleave", start);
  }

  /* -------------------------------------------------- active nav highlight */
  var links = Array.prototype.slice
    .call(document.querySelectorAll('.nav ul a[href^="#"]'))
    .filter(function (a) { return a.getAttribute("href").length > 1; });
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }
})();
