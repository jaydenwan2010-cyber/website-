/* =========================================================================
   Liftoff — motion + 3D
   ========================================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     1. Header state + mobile nav
     ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');

  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------
     2. Reveal on scroll
     ------------------------------------------------------------------ */
  var revealables = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduced) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseFloat(el.dataset.delay || 0) + i * 40;
        setTimeout(function () { el.classList.add('in'); }, delay);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px' });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     3. 3D tilt on cards (mouse-tracked, perspective per card)
     ------------------------------------------------------------------ */
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !reduced) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      var max = parseFloat(card.dataset.tilt) || 8;

      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        card.style.transform =
          'perspective(900px) rotateX(' + ((0.5 - py) * max).toFixed(2) + 'deg)' +
          ' rotateY(' + ((px - 0.5) * max).toFixed(2) + 'deg)' +
          ' translateY(-6px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------
     4. Hero mock: parallax follow
     ------------------------------------------------------------------ */
  var stage = document.querySelector('.stage');
  var mock = document.querySelector('.mock');
  if (stage && mock && canHover && !reduced) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      mock.style.transform =
        'rotateY(' + (-17 + px * 22).toFixed(2) + 'deg) rotateX(' + (9 - py * 18).toFixed(2) + 'deg)';
    });
    stage.addEventListener('pointerleave', function () {
      mock.style.transform = 'rotateY(-17deg) rotateX(9deg)';
    });
  }

  /* ------------------------------------------------------------------
     5. Animated counters
     ------------------------------------------------------------------ */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        cio.unobserve(el);
        var target = parseFloat(el.dataset.count);
        var suffix = el.dataset.suffix || '';
        var prefix = el.dataset.prefix || '';
        var decimals = (el.dataset.decimals | 0);
        if (reduced) { el.textContent = prefix + target.toFixed(decimals) + suffix; return; }
        var start = performance.now(), dur = 1500;
        (function step(now) {
          var t = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
        })(start);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ------------------------------------------------------------------
     6. Hero: real-time 3D accretion disk (hand-rolled projection)
     ------------------------------------------------------------------ */
  var canvas = document.getElementById('bh-canvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var COUNT = window.innerWidth < 700 ? 700 : 1400;
    var particles = [];
    var stars = [];
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    for (var i = 0; i < COUNT; i++) {
      var pr0 = 0.9 + Math.pow(Math.random(), 0.55) * 3.1;
      particles.push({
        r: pr0,
        a: Math.random() * Math.PI * 2,
        h: (Math.random() - 0.5) * 0.16 * pr0,   // disk thickness
        sp: 0.55 / Math.pow(pr0, 1.45),          // keplerian-ish falloff
        sz: 0.5 + Math.random() * 1.5,
        al: 0.25 + Math.random() * 0.75
      });
    }
    for (var s = 0; s < 130; s++) {
      stars.push({ x: Math.random(), y: Math.random(), z: Math.random(), tw: Math.random() * Math.PI * 2 });
    }

    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.max(W * dpr, 1);
      canvas.height = Math.max(H * dpr, 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', function (e) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5);
      pointer.ty = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });

    // Camera / disk orientation
    var INC = 1.12;                 // disk inclination (radians)
    var FOCAL = 620;
    var CAM = 7.4;

    function project(x, y, z, scale, cx, cy, tiltX, tiltY) {
      var cyw = Math.cos(tiltY), syw = Math.sin(tiltY);
      var x1 = x * cyw - z * syw;
      var z1 = x * syw + z * cyw;
      var inc = INC + tiltX;
      var ci = Math.cos(inc), si = Math.sin(inc);
      var y2 = y * ci - z1 * si;
      var z2 = y * si + z1 * ci;
      var depth = z2 + CAM;
      if (depth < 0.15) depth = 0.15;
      var k = FOCAL / depth;
      return { x: cx + x1 * k * scale, y: cy + y2 * k * scale, k: k, d: z2 };
    }

    function tone(r, alpha) {
      // hot amber inside → deep red outside
      var t = Math.min(Math.max((r - 0.9) / 3.1, 0), 1);
      var hue = 42 - t * 30;
      var light = 74 - t * 40;
      var sat = 88 + t * 12;
      return 'hsla(' + hue.toFixed(0) + ',' + sat.toFixed(0) + '%,' + light.toFixed(0) + '%,' + alpha.toFixed(3) + ')';
    }

    function paint(list, scale) {
      for (var i2 = 0; i2 < list.length; i2++) {
        var q = list[i2];
        var size = q.p.sz * (q.k / FOCAL) * scale * 2.6;
        if (size < 0.2) continue;
        // brighter where the disk sweeps toward the camera (relativistic beaming)
        var beam = 0.55 + 0.45 * Math.cos(q.p.a);
        ctx.fillStyle = tone(q.p.r, q.p.al * 0.34 * beam);
        ctx.beginPath();
        ctx.arc(q.x, q.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    var last = performance.now();
    var running = true;

    function frame(now) {
      var dt = Math.min((now - last) / 16.67, 3);
      last = now;

      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      var wide = W > 980;
      var cx = W * (wide ? 0.6 : 0.5);
      var cy = H * (wide ? 0.47 : 0.3);
      var scale = Math.max(Math.min(W, H) / 700, 0.5) * 1.3;
      var tiltY = pointer.x * 0.42;
      var tiltX = pointer.y * 0.26;

      // fade instead of clear → orbital motion trails
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(5,5,5,0.26)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // starfield
      for (var si = 0; si < stars.length; si++) {
        var st = stars[si];
        st.tw += 0.02 * dt;
        var a = 0.16 + Math.abs(Math.sin(st.tw)) * 0.3 * st.z;
        ctx.fillStyle = 'rgba(255,236,220,' + a.toFixed(3) + ')';
        ctx.fillRect(st.x * W - pointer.x * 40 * st.z, st.y * H - pointer.y * 26 * st.z, 1.2 + st.z, 1.2 + st.z);
      }

      // outer halo glow
      var haloR = 300 * scale;
      var halo = ctx.createRadialGradient(cx, cy, 10 * scale, cx, cy, haloR);
      halo.addColorStop(0, 'rgba(255,140,50,0.20)');
      halo.addColorStop(0.4, 'rgba(230,70,15,0.11)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // disk particles, split around the event horizon
      var behind = [], front = [];
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        pt.a += pt.sp * 0.016 * dt;
        var pr = project(Math.cos(pt.a) * pt.r, pt.h, Math.sin(pt.a) * pt.r, scale, cx, cy, tiltX, tiltY);
        pr.p = pt;
        (pr.d < 0 ? behind : front).push(pr);
      }

      paint(behind, scale);

      // event horizon + photon ring
      var hr = 78 * scale;
      ctx.globalCompositeOperation = 'source-over';
      var core = ctx.createRadialGradient(cx, cy, hr * 0.55, cx, cy, hr * 1.25);
      core.addColorStop(0, 'rgba(0,0,0,1)');
      core.addColorStop(0.72, 'rgba(0,0,0,0.96)');
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, hr * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 2.4 * scale;
      ctx.strokeStyle = 'rgba(255,165,85,0.55)';
      ctx.shadowColor = 'rgba(255,120,40,0.9)';
      ctx.shadowBlur = 26 * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, hr * 1.02, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      paint(front, scale);

      ctx.globalCompositeOperation = 'source-over';
      if (running) requestAnimationFrame(frame);
    }

    if (reduced) {
      running = false;
      frame(performance.now());
    } else {
      requestAnimationFrame(frame);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          running = false;
        } else if (!running) {
          running = true;
          last = performance.now();
          requestAnimationFrame(frame);
        }
      });
    }
  }

  /* ------------------------------------------------------------------
     7. Enquiry form → WhatsApp / e-mail
     ------------------------------------------------------------------ */
  var WA_NUMBER = '60126784031';
  var EMAIL = 'jaydenwan2010@gmail.com';

  function buildMessage(f) {
    return [
      'Hi Liftoff! I would like a website.',
      '',
      'Name: ' + (f.name || '-'),
      'Business: ' + (f.business || '-'),
      'Package: ' + (f.package || '-'),
      'Budget: ' + (f.budget || '-'),
      'Email: ' + (f.email || '-'),
      '',
      'Details:',
      (f.message || '-')
    ].join('\n');
  }

  document.querySelectorAll('[data-enquiry]').forEach(function (form) {
    var read = function () {
      var d = {};
      new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
      return d;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      window.open(
        'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage(read())),
        '_blank', 'noopener'
      );
    });

    var mailBtn = form.querySelector('[data-send-email]');
    if (mailBtn) {
      mailBtn.addEventListener('click', function () {
        if (!form.reportValidity()) return;
        var d = read();
        window.location.href = 'mailto:' + EMAIL +
          '?subject=' + encodeURIComponent('Website enquiry — ' + (d.business || d.name || 'New lead')) +
          '&body=' + encodeURIComponent(buildMessage(d));
      });
    }
  });

  /* Prefill package from pricing buttons (?package=Growth) */
  var pkg = new URLSearchParams(window.location.search).get('package');
  if (pkg) {
    var sel = document.querySelector('select[name="package"]');
    if (sel) {
      Array.prototype.forEach.call(sel.options, function (o) {
        if (o.value.toLowerCase() === pkg.toLowerCase()) sel.value = o.value;
      });
    }
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
