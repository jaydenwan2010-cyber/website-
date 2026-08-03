/* =========================================================================
   SiteCraft — motion + 3D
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
      // pale signal-green core → deep alien green at the rim
      var t = Math.min(Math.max((r - 0.9) / 3.1, 0), 1);
      var hue = 160 - t * 58;
      var light = 72 - t * 38;
      var sat = 90 + t * 10;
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
      ctx.fillStyle = 'rgba(3,7,4,0.26)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // starfield
      for (var si = 0; si < stars.length; si++) {
        var st = stars[si];
        st.tw += 0.02 * dt;
        var a = 0.16 + Math.abs(Math.sin(st.tw)) * 0.3 * st.z;
        ctx.fillStyle = 'rgba(214,255,232,' + a.toFixed(3) + ')';
        ctx.fillRect(st.x * W - pointer.x * 40 * st.z, st.y * H - pointer.y * 26 * st.z, 1.2 + st.z, 1.2 + st.z);
      }

      // outer halo glow
      var haloR = 300 * scale;
      var halo = ctx.createRadialGradient(cx, cy, 10 * scale, cx, cy, haloR);
      halo.addColorStop(0, 'rgba(61,255,136,0.18)');
      halo.addColorStop(0.4, 'rgba(20,190,110,0.10)');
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
     6b. Hero: rotating wireframe alien head
     ------------------------------------------------------------------ */
  var head3d = document.getElementById('alien-canvas');
  if (head3d && head3d.getContext) {
    var hx = head3d.getContext('2d');
    var HW = 0, HH = 0, hdpr = 1;
    var hp = { x: 0, y: 0, tx: 0, ty: 0 };

    var hResize = function () {
      hdpr = Math.min(window.devicePixelRatio || 1, 2);
      HW = head3d.clientWidth;
      HH = head3d.clientHeight;
      head3d.width = Math.max(HW * hdpr, 1);
      head3d.height = Math.max(HH * hdpr, 1);
      hx.setTransform(hdpr, 0, 0, hdpr, 0, 0);
    };
    hResize();
    window.addEventListener('resize', hResize);
    window.addEventListener('pointermove', function (e) {
      hp.tx = e.clientX / window.innerWidth - 0.5;
      hp.ty = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    // Profile of a classic grey: a wide cranium that reaches its widest at the
    // temples, then falls away through the cheeks to a small pointed chin.
    // v runs 0 (crown) to PI (chin); u runs around the head.
    var BROW = 0.42;                       // where the skull stops flaring
    var R_BROW = Math.sin(BROW * Math.PI) * 1.06;

    function surface(u, v) {
      var t = v / Math.PI;
      var r;
      if (t < BROW) {
        r = Math.sin(v) * 1.06;                                  // dome
      } else {
        r = R_BROW * Math.pow(1 - (t - BROW) / (1 - BROW), 1.3); // jaw to chin
      }
      var y = Math.cos(v) * 1.35;
      return { x: r * Math.cos(u) * 0.94, y: y, z: r * Math.sin(u) * 0.74 };
    }

    var LAT = 11, LON = 15, SEG = 42;
    var HFOCAL = 460, HCAM = 4.2;

    function hProject(p, yaw, pitch, k0, ox, oy) {
      var cyw = Math.cos(yaw), syw = Math.sin(yaw);
      var x1 = p.x * cyw - p.z * syw;
      var z1 = p.x * syw + p.z * cyw;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var y1 = p.y * cp - z1 * sp;
      var z2 = p.y * sp + z1 * cp;
      var depth = z2 + HCAM;
      if (depth < 0.4) depth = 0.4;
      var k = HFOCAL / depth;
      return { x: ox + x1 * k * k0, y: oy - y1 * k * k0, d: z2, k: k };
    }

    // scanline texture, built once and reused as a fill pattern
    var scanPat = (function () {
      var t = document.createElement('canvas');
      t.width = 1; t.height = 4;
      var tc = t.getContext('2d');
      tc.fillStyle = 'rgba(61,255,136,0.05)';
      tc.fillRect(0, 0, 1, 1);
      return hx.createPattern(t, 'repeat');
    })();

    var hStart = performance.now();
    var hRun = true;

    function hFrame(now) {
      var t = now - hStart;
      hp.x += (hp.tx - hp.x) * 0.05;
      hp.y += (hp.ty - hp.y) * 0.05;

      var ox = HW * 0.47, oy = HH * 0.35;
      var k0 = Math.min(HW, HH) / 500;
      var yaw = Math.sin(t * 0.00021) * 0.42 + hp.x * 0.85;
      var pitch = Math.sin(t * 0.00017) * 0.07 + hp.y * 0.3;
      // a scanner line travelling down the mesh
      var sweep = 1.25 - ((t * 0.00022) % 1) * 2.6;

      hx.clearRect(0, 0, HW, HH);

      // aura
      var auraR = Math.min(HW, HH) * 0.42;
      var aura = hx.createRadialGradient(ox, oy, auraR * 0.1, ox, oy, auraR);
      aura.addColorStop(0, 'rgba(61,255,136,0.18)');
      aura.addColorStop(0.55, 'rgba(34,245,208,0.07)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      hx.fillStyle = aura;
      hx.beginPath();
      hx.arc(ox, oy, auraR, 0, Math.PI * 2);
      hx.fill();

      hx.globalCompositeOperation = 'lighter';
      hx.lineJoin = 'round';
      hx.lineCap = 'round';
      hx.shadowBlur = 0;

      // A strand is stroked as whole runs, split where it crosses from the far
      // side to the near side — one path per run, not one per segment.
      function strand(pts, lit) {
        var run = [], i, prev = null;
        var flush = function () {
          if (run.length < 2) { run = []; return; }
          var mean = 0;
          for (var q = 0; q < run.length; q++) mean += run[q].d;
          mean /= run.length;
          var f = Math.min(Math.max((mean + 1.1) / 2.2, 0), 1);
          var alpha = 0.06 + f * 0.46;
          if (lit) alpha = Math.min(alpha + 0.5, 1);
          // bloom pass, then the crisp line over it
          hx.beginPath();
          hx.moveTo(run[0].x, run[0].y);
          for (var w = 1; w < run.length; w++) hx.lineTo(run[w].x, run[w].y);
          hx.strokeStyle = lit
            ? 'rgba(150,255,205,' + (alpha * 0.4).toFixed(3) + ')'
            : 'rgba(61,255,136,' + (alpha * 0.32).toFixed(3) + ')';
          hx.lineWidth = 5 * (0.5 + f * 0.7);
          hx.stroke();
          hx.strokeStyle = lit
            ? 'rgba(206,255,230,' + alpha.toFixed(3) + ')'
            : 'rgba(61,255,136,' + alpha.toFixed(3) + ')';
          hx.lineWidth = (lit ? 1.7 : 1) * (0.6 + f * 0.6);
          hx.stroke();
          run = [];
        };
        for (i = 0; i < pts.length; i++) {
          if (prev && (pts[i].d >= 0) !== (prev.d >= 0)) flush();
          run.push(pts[i]);
          prev = pts[i];
        }
        flush();
      }

      var i, j, pts, sp2, pr;

      // rings around the head — each sits at a fixed height, so the scanner
      // lights them one after another on its way down
      for (i = 1; i < LAT; i++) {
        var v = (i / LAT) * Math.PI;
        pts = [];
        for (j = 0; j <= SEG; j++) {
          sp2 = surface((j / SEG) * Math.PI * 2, v);
          pr = hProject(sp2, yaw, pitch, k0, ox, oy);
          pts.push(pr);
        }
        strand(pts, Math.abs(Math.cos(v) * 1.35 - sweep) < 0.13);
      }
      // crown-to-chin lines
      for (i = 0; i < LON; i++) {
        var u = (i / LON) * Math.PI * 2;
        pts = [];
        for (j = 0; j <= 24; j++) {
          sp2 = surface(u, (j / 24) * Math.PI);
          pr = hProject(sp2, yaw, pitch, k0, ox, oy);
          pts.push(pr);
        }
        strand(pts, false);
      }

      // the eyes: two slanted almonds set on the face, hidden as the head turns away
      hx.shadowBlur = 0;
      for (var e = 0; e < 2; e++) {
        var side = e ? 1 : -1;
        var ue = Math.PI / 2 + side * 0.58;
        var ve = 1.42;
        var c = surface(ue, ve);
        var cp2 = hProject(c, yaw, pitch, k0, ox, oy);
        var facing = Math.min(Math.max((cp2.d + 0.35) / 0.9, 0), 1);
        if (facing <= 0.02) continue;

        var rx = 0.3 * k0 * cp2.k;
        var ry = 0.135 * k0 * cp2.k;
        hx.save();
        hx.translate(cp2.x, cp2.y);
        hx.rotate(side * 0.55 - pitch * 0.5);
        hx.scale(1, 1);

        hx.globalCompositeOperation = 'source-over';
        hx.beginPath();
        hx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        hx.fillStyle = 'rgba(2,10,6,' + (0.92 * facing).toFixed(3) + ')';
        hx.fill();

        hx.globalCompositeOperation = 'lighter';
        hx.lineWidth = 1.6;
        hx.strokeStyle = 'rgba(61,255,136,' + (0.9 * facing).toFixed(3) + ')';
        hx.shadowColor = 'rgba(61,255,136,0.9)';
        hx.shadowBlur = 16;
        hx.stroke();

        // wet highlight, offset toward the light
        hx.beginPath();
        hx.ellipse(-rx * 0.3, -ry * 0.25, rx * 0.28, ry * 0.3, 0, 0, Math.PI * 2);
        hx.fillStyle = 'rgba(200,255,228,' + (0.5 * facing).toFixed(3) + ')';
        hx.shadowBlur = 10;
        hx.fill();
        hx.restore();
      }

      hx.shadowBlur = 0;
      hx.globalCompositeOperation = 'source-over';
      if (scanPat) {
        hx.fillStyle = scanPat;
        hx.fillRect(0, 0, HW, HH);
      }
      if (hRun) requestAnimationFrame(hFrame);
    }

    if (reduced) {
      hRun = false;
      hFrame(performance.now() + 1800);
    } else {
      requestAnimationFrame(hFrame);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          hRun = false;
        } else if (!hRun) {
          hRun = true;
          requestAnimationFrame(hFrame);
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
      'Hi SiteCraft! I would like a website.',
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
