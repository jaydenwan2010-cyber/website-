/* Bloo Digital — interactions */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- sticky header ---------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.progress');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('stuck', y > 24);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- mobile nav ------------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---- scroll reveal ---------------------------------------------------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || reduced) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseFloat(el.getAttribute('data-reveal')) || 0;
        setTimeout(function () { el.classList.add('in'); }, delay * 1000);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px' });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- animated counters ------------------------------------------------ */
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = (String(target).split('.')[1] || '').length;
    if (reduced) { el.textContent = target.toFixed(decimals) + suffix; return; }
    var start = performance.now(), dur = 1600;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          co.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ---- card spotlight --------------------------------------------------- */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---- mascot: parallax tilt + eye tracking ----------------------------- */
  var stages = document.querySelectorAll('.stage');
  if (!reduced && window.matchMedia('(pointer:fine)').matches) {
    stages.forEach(function (stage) {
      var art = stage.querySelector('.mascot');
      if (!art) return;
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        art.style.transform = 'perspective(900px) rotateY(' + (dx * 8).toFixed(2) + 'deg) rotateX(' +
          (-dy * 6).toFixed(2) + 'deg) translate(' + (dx * 12).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
        var pupils = stage.querySelector('#mk-pupils');
        if (pupils) {
          pupils.style.transform = 'translate(' + (dx * 7).toFixed(1) + 'px,' + (dy * 6).toFixed(1) + 'px)';
          pupils.style.transition = 'transform .18s ease-out';
        }
      });
      stage.addEventListener('pointerleave', function () {
        art.style.transform = '';
        var pupils = stage.querySelector('#mk-pupils');
        if (pupils) pupils.style.transform = '';
      });
    });
  }

  /* mascot reacts to a click */
  document.querySelectorAll('.mascot').forEach(function (art) {
    art.addEventListener('click', function () {
      art.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.06) rotate(-4deg)' }, { transform: 'scale(1)' }],
        { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    });
  });

  /* ---- FAQ accordion ---------------------------------------------------- */
  document.querySelectorAll('.qa').forEach(function (item) {
    var btn = item.querySelector('button');
    var ans = item.querySelector('.ans');
    if (!btn || !ans) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : '';
    });
  });

  /* ---- contact form (front-end only) ------------------------------------ */
  var form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = form.querySelector('.form-ok');
      if (ok) ok.classList.add('show');
      form.reset();
    });
  }

  /* ---- mark current nav link -------------------------------------------- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });
})();
