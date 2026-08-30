/* ============================================================
   BLUO CREATIVE — interface layer
   Navigation, reveals, 3D tilt, accordions, case studies, form.
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

  /* ---------- Navigation ---------- */
  var nav = document.querySelector('.site-nav');
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.mobile-menu');

  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    if (reduced) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            ro.unobserve(en.target);
          }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(function (el, i) {
        if (!el.style.getPropertyValue('--d')) {
          el.style.setProperty('--d', (i % 4) * 90 + 'ms');
        }
        ro.observe(el);
      });
    }
  }

  /* ---------- Holographic pointer glow + 3D tilt ---------- */
  if (!coarse && !reduced) {
    document.querySelectorAll('.holo').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        if (card.classList.contains('tilt')) {
          var rx = (0.5 - py) * 13;
          var ry = (px - 0.5) * 15;
          card.style.transform =
            'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
        }
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Services accordion ---------- */
  document.querySelectorAll('.svc-head').forEach(function (head) {
    head.addEventListener('click', function () {
      var row = head.closest('.svc-row');
      var open = row.classList.contains('open');
      document.querySelectorAll('.svc-row.open').forEach(function (r) {
        r.classList.remove('open');
        r.querySelector('.svc-head').setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        row.classList.add('open');
        head.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Project filters ---------- */
  var filterBar = document.querySelector('.filter-bar');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      filterBar.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.dataset.filter;
      document.querySelectorAll('.proj').forEach(function (p) {
        var match = f === 'all' || (p.dataset.tags || '').indexOf(f) !== -1;
        p.classList.toggle('hidden', !match);
      });
    });
  }

  /* ---------- Case study overlay ---------- */
  var caseEl = document.getElementById('case-study');
  if (caseEl) {
    var body = document.getElementById('case-body');
    var lastFocus = null;

    function openCase(card) {
      var tpl = document.getElementById(card.dataset.case);
      if (!tpl) return;
      lastFocus = card;
      body.innerHTML = tpl.innerHTML;
      caseEl.classList.add('open');
      caseEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      caseEl.scrollTop = 0;
      caseEl.querySelector('.case-close').focus();
    }
    function closeCase() {
      caseEl.classList.remove('open');
      caseEl.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
      if (lastFocus) lastFocus.focus();
    }

    document.querySelectorAll('.proj[data-case]').forEach(function (card) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.addEventListener('click', function () { openCase(card); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCase(card); }
      });
    });
    caseEl.addEventListener('click', function (e) {
      if (e.target.closest('.case-close') || e.target === caseEl) closeCase();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && caseEl.classList.contains('open')) closeCase();
    });
  }

  /* ---------- Contact form: transmission sequence ---------- */
  var form = document.getElementById('transmit-form');
  if (form) {
    var overlay = document.querySelector('.transmission');
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('.transmit');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.classList.contains('sending')) return;

      btn.classList.add('sending');
      status.textContent = 'Encoding message…';
      if (overlay) overlay.classList.add('on');
      if (window.BLUO_TRANSMIT) window.BLUO_TRANSMIT();

      setTimeout(function () { status.textContent = 'Transmitting to the BLUO universe…'; }, 700);
      setTimeout(function () {
        btn.classList.remove('sending');
        if (overlay) overlay.classList.remove('on');
        status.textContent = 'Message received. Our team will reply within one working day.';
        form.reset();
      }, 2200);
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
