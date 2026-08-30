/* ============================================================
   BLUO CREATIVE — Digital Universe (WebGL layer)
   Procedural 3D mascot + scroll-driven cinematic scenes.
   Requires THREE (r128 global build).
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasWebGL = (function () {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  })();

  if (!window.THREE || !hasWebGL) {
    document.documentElement.classList.add('no-webgl');
    return;
  }

  var isMobile = window.matchMedia('(max-width: 860px)').matches;
  var isTablet = window.matchMedia('(max-width: 1180px)').matches;
  var QUALITY = isMobile ? 0.55 : (isTablet ? 0.8 : 1);

  var C = {
    blue: 0x1769ff,
    cyan: 0x38bdf8,
    bright: 0x4d8dff,
    deep: 0x0a1a44,
    navy: 0x050816,
    white: 0xffffff
  };

  /* ---------- Pointer (global, smoothed) ---------- */
  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', function (e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---------- Scene registry with a single RAF loop ---------- */
  var scenes = [];
  var clock = new THREE.Clock();

  function Stage(el, opts) {
    opts = opts || {};
    this.el = el;
    this.opts = opts;
    this.visible = true;
    this.progress = 0;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.6 : 2));
    this.renderer.setClearColor(0x000000, 0);
    if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    if (opts.fog !== false) {
      this.scene.fog = new THREE.FogExp2(opts.fogColor || 0x050816, opts.fogDensity || 0.028);
    }
    this.camera = new THREE.PerspectiveCamera(opts.fov || 48, 1, 0.1, 260);
    this.camera.position.set(0, 0, opts.z || 12);

    this.fit = opts.fit || 0;   // reference canvas height for distance scaling
    this.baseZ = opts.z || 12;
    this.resize();
    var self = this;
    this._ro = new ResizeObserver(function () { self.resize(); });
    this._ro.observe(el);

    // Pause rendering while off-screen
    this._io = new IntersectionObserver(function (entries) {
      self.visible = entries[0].isIntersecting;
    }, { rootMargin: '120px' });
    this._io.observe(el);

    scenes.push(this);
  }

  Stage.prototype.resize = function () {
    var w = this.el.clientWidth;
    var h = this.el.clientHeight;
    if (!w || !h) return;   // hidden or not yet laid out
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.fit) {
      this.camera.position.z = this.baseZ * Math.min(2.4, Math.max(0.9, h / this.fit));
    }
    this.camera.updateProjectionMatrix();
    if (this.onResize) this.onResize(w, h);
  };

  Stage.prototype.render = function () {
    this.renderer.render(this.scene, this.camera);
  };

  function loop() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i];
      if (!s.visible) continue;
      if (s.update) s.update(t, dt);
      s.render();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- Lighting rig shared by every scene ---------- */
  function lightRig(scene, intensity) {
    intensity = intensity || 1;
    scene.add(new THREE.HemisphereLight(0x7fb2ff, 0x040713, 0.85 * intensity));

    var key = new THREE.DirectionalLight(0xffffff, 1.15 * intensity);
    key.position.set(4, 6, 8);
    scene.add(key);

    var rimA = new THREE.PointLight(C.cyan, 2.4 * intensity, 40);
    rimA.position.set(-7, 2.5, -4);
    scene.add(rimA);

    var rimB = new THREE.PointLight(C.blue, 2.6 * intensity, 46);
    rimB.position.set(7, -3, 3);
    scene.add(rimB);

    var fill = new THREE.PointLight(C.bright, 1.2 * intensity, 30);
    fill.position.set(0, -5, 6);
    scene.add(fill);

    return { key: key, rimA: rimA, rimB: rimB };
  }

  /* ============================================================
     THE MASCOT — a blue, one-eyed, glossy alien.
     Built procedurally so it stays crisp at any size and needs
     no external model download.
     ============================================================ */
  function createMascot(opts) {
    opts = opts || {};
    var seg = isMobile ? 32 : 64;
    var g = new THREE.Group();

    var skin = new THREE.MeshPhysicalMaterial({
      color: C.blue,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      reflectivity: 0.7
    });
    var skinDark = new THREE.MeshPhysicalMaterial({
      color: 0x0d3aa8, roughness: 0.35, metalness: 0.1, clearcoat: 0.8
    });
    var glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff0ff, roughness: 0.02, metalness: 0, clearcoat: 1,
      transparent: true, opacity: 0.35
    });
    var scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6fbff, roughness: 0.08, metalness: 0, clearcoat: 1
    });
    var irisMat = new THREE.MeshStandardMaterial({
      color: C.cyan, roughness: 0.15, metalness: 0.4,
      emissive: C.cyan, emissiveIntensity: 0.55
    });
    var pupilMat = new THREE.MeshStandardMaterial({ color: 0x030816, roughness: 0.1 });
    var glowMat = new THREE.MeshBasicMaterial({ color: C.cyan });

    /* Body — a smooth, rounded, slightly egg-shaped form */
    var body = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg), skin);
    body.scale.set(1, 1.08, 0.96);
    g.add(body);

    /* Head dome blends into the body for a one-piece silhouette */
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, seg, seg), skin);
    dome.position.y = 0.42;
    dome.scale.set(1.02, 0.92, 1);
    g.add(dome);

    /* Eye assembly */
    var eye = new THREE.Group();
    eye.position.set(0, 0.44, 0.72);
    g.add(eye);

    var socket = new THREE.Mesh(new THREE.SphereGeometry(0.5, seg, seg), skinDark);
    socket.scale.set(1, 1, 0.55);
    socket.position.z = -0.06;
    eye.add(socket);

    var sclera = new THREE.Mesh(new THREE.SphereGeometry(0.44, seg, seg), scleraMat);

    var iris = new THREE.Mesh(new THREE.SphereGeometry(0.3, seg, seg), irisMat);
    iris.position.z = 0.26;
    iris.scale.z = 0.55;

    var pupil = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 32), pupilMat);
    pupil.position.z = 0.4;
    pupil.scale.z = 0.5;

    var spark = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    spark.position.set(-0.15, 0.16, 0.43);

    var lens = new THREE.Mesh(new THREE.SphereGeometry(0.47, seg, seg), glassMat);
    lens.scale.z = 0.8;

    /* Blinking is done by closing the eye contents into the dark socket,
       which reads cleanly from any angle and never breaks the silhouette. */
    var eyeInner = new THREE.Group();
    eyeInner.add(sclera, iris, pupil, spark, lens);
    eye.add(eyeInner);

    /* Antenna with a glowing tip */
    var stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.05, 0.62, 16),
      skinDark
    );
    stalk.position.set(0.1, 1.26, -0.06);
    stalk.rotation.z = -0.18;
    g.add(stalk);

    var tipGroup = new THREE.Group();
    tipGroup.position.set(0.16, 1.6, -0.08);
    g.add(tipGroup);
    var tip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 32), glowMat);
    tipGroup.add(tip);
    var tipHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 24),
      new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.16 })
    );
    tipGroup.add(tipHalo);
    var tipLight = new THREE.PointLight(C.cyan, 1.6, 6);
    tipGroup.add(tipLight);

    /* Arms — soft capsule-ish blobs, no hard joints */
    function arm(side) {
      var a = new THREE.Group();
      var upper = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 28), skin);
      upper.scale.set(1, 1.5, 1);
      upper.position.y = -0.24;
      a.add(upper);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 28), skin);
      hand.position.y = -0.55;
      a.add(hand);
      a.position.set(side * 0.94, -0.02, 0.12);
      a.rotation.z = side * 0.5;
      return a;
    }
    var armL = arm(-1), armR = arm(1);
    g.add(armL, armR);

    /* Feet keep the silhouette grounded and readable */
    function foot(side) {
      var f = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 28), skin);
      f.scale.set(1, 0.62, 1.25);
      f.position.set(side * 0.42, -1.02, 0.16);
      return f;
    }
    g.add(foot(-1), foot(1));

    /* Belly plate — a subtle premium accent, not a graphic */
    var plate = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.035, 12, 48),
      new THREE.MeshStandardMaterial({ color: C.cyan, emissive: C.cyan, emissiveIntensity: 0.4, roughness: 0.3 })
    );
    plate.position.set(0, -0.34, 0.86);
    plate.scale.z = 0.4;
    g.add(plate);

    /* Soft pool of light beneath the mascot — grounds it without a hard shadow */
    var pad = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(), color: C.blue, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    pad.scale.set(3.4, 1.1, 1);
    pad.position.y = -1.55;
    g.add(pad);

    g.scale.setScalar(opts.scale || 1);

    /* --- behaviour --- */
    var blinkAt = 2 + Math.random() * 3;
    var blinking = 0;
    var api = {
      group: g,
      eye: eye,
      iris: iris,
      wave: 0,
      lookStrength: opts.lookStrength == null ? 1 : opts.lookStrength,
      pulse: function (v) { tipLight.intensity = 1.6 + v * 3; },
      update: function (t, dt) {
        // Gentle idle float + breathing
        g.position.y = (opts.baseY || 0) + Math.sin(t * 0.75) * 0.18;
        body.scale.y = 1.08 + Math.sin(t * 1.4) * 0.018;
        body.scale.x = 1 - Math.sin(t * 1.4) * 0.012;

        // Natural slow rotation, biased toward the cursor
        var targetRotY = (opts.faceForward ? 0 : Math.sin(t * 0.22) * 0.45) + pointer.x * 0.5 * api.lookStrength;
        var targetRotX = pointer.y * 0.22 * api.lookStrength + Math.sin(t * 0.31) * 0.05;
        g.rotation.y += (targetRotY - g.rotation.y) * 0.045;
        g.rotation.x += (targetRotX - g.rotation.x) * 0.045;
        g.rotation.z = Math.sin(t * 0.4) * 0.04;

        // The eye tracks the cursor a little further than the head does
        eye.rotation.y += (pointer.x * 0.42 * api.lookStrength - eye.rotation.y) * 0.08;
        eye.rotation.x += (pointer.y * 0.3 * api.lookStrength - eye.rotation.x) * 0.08;
        iris.position.x = pointer.x * 0.05 * api.lookStrength;
        iris.position.y = -pointer.y * 0.04 * api.lookStrength;

        // Blink
        blinkAt -= dt;
        if (blinkAt <= 0) { blinking = 0.3; blinkAt = 3.4 + Math.random() * 4.5; }
        if (blinking > 0) {
          blinking -= dt;
          var bp = 1 - Math.abs((blinking / 0.3) * 2 - 1); // 0→1→0
          eyeInner.scale.y = 1 - bp * 0.94;
          eyeInner.position.y = -bp * 0.04;
        } else {
          eyeInner.scale.y += (1 - eyeInner.scale.y) * 0.3;
          eyeInner.position.y *= 0.7;
        }

        // Antenna sway + glow pulse
        tipGroup.position.x = 0.16 + Math.sin(t * 1.1) * 0.05;
        tipGroup.position.z = -0.08 + Math.cos(t * 0.9) * 0.04;
        tipHalo.scale.setScalar(1 + Math.sin(t * 2.2) * 0.14);

        // Arms: idle drift, or a friendly wave when asked
        armL.rotation.z = -0.5 + Math.sin(t * 0.9) * 0.08;
        if (api.wave > 0) {
          armR.rotation.z = 0.5 + 1.5 * api.wave + Math.sin(t * 7) * 0.45 * api.wave;
          armR.position.y = -0.02 + 0.34 * api.wave;
        } else {
          armR.rotation.z = 0.5 + Math.sin(t * 0.9 + 1) * 0.08;
          armR.position.y = -0.02;
        }
      }
    };
    return api;
  }

  /* ---------- Reusable star / particle field ---------- */
  function createStars(count, radius, size, color, opacity) {
    count = Math.round(count * QUALITY);
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      // Distribute in a shell so the camera can fly through it
      var r = radius * (0.35 + Math.random() * 0.65);
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      pos[i * 3 + 2] = r * Math.cos(ph);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      color: color || 0xbcd6ff,
      size: size || 0.06,
      sizeAttenuation: true,
      transparent: true,
      opacity: opacity == null ? 0.85 : opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    return new THREE.Points(geo, mat);
  }

  var _glowTex = null;
  function glowTexture() {
    if (_glowTex) return _glowTex;
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _glowTex = new THREE.CanvasTexture(c);
    return _glowTex;
  }

  function glassSolid(geo, color, opacity) {
    return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
      color: color || C.bright,
      roughness: 0.15,
      metalness: 0.35,
      clearcoat: 1,
      transparent: true,
      opacity: opacity == null ? 0.72 : opacity
    }));
  }

  function ring(r, tube, color, opacity) {
    return new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 10, 90),
      new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
  }

  /* ---------- Scroll progress helper ---------- */
  function sectionProgress(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    if (total <= 0) return Math.min(1, Math.max(0, 1 - r.bottom / (window.innerHeight + r.height)));
    return Math.min(1, Math.max(0, -r.top / total));
  }

  /* ============================================================
     SCENE 01 — HERO: mascot in open space, camera flies forward
     ============================================================ */
  var heroEl = document.getElementById('scene-hero');
  if (heroEl) {
    var st = new Stage(heroEl, { fov: 46, z: 9, fogDensity: 0.022 });
    lightRig(st.scene);

    var world = new THREE.Group();
    st.scene.add(world);

    var stars = createStars(1400, 46, 0.075, 0xcbe0ff, 0.9);
    var dust = createStars(600, 22, 0.05, C.cyan, 0.55);
    world.add(stars, dust);

    var mascot = createMascot({ scale: 1.35 });
    world.add(mascot.group);

    // Where the character sits depends on the shape of the viewport: beside the
    // headline on desktop, above it on a phone.
    var heroAnchor = { x: 2.7, y: 0.1 };
    st.onResize = function (w, h) {
      if (!w || !h) return;
      var worldH = 2 * 9 * Math.tan((st.camera.fov * Math.PI / 180) / 2);
      var worldW = worldH * (w / h);
      if (w < 860) {
        mascot.group.scale.setScalar(0.72);
        heroAnchor.x = worldW * 0.06;
        heroAnchor.y = worldH * 0.26;
      } else {
        mascot.group.scale.setScalar(1.35);
        heroAnchor.x = worldW * 0.24;
        heroAnchor.y = 0.1;
      }
      mascot.group.position.x = heroAnchor.x;
    };
    st.onResize(heroEl.clientWidth, heroEl.clientHeight);

    // Energy rings around the mascot
    var ringGroup = new THREE.Group();
    ringGroup.position.copy(mascot.group.position);
    world.add(ringGroup);
    var r1 = ring(2.5, 0.012, C.cyan, 0.55); r1.rotation.x = 1.2;
    var r2 = ring(3.1, 0.008, C.bright, 0.4); r2.rotation.set(0.5, 0.6, 0);
    var r3 = ring(3.9, 0.006, C.blue, 0.3); r3.rotation.set(-0.7, 0.2, 0.4);
    ringGroup.add(r1, r2, r3);

    // Floating abstract geometry scattered through depth
    var shapes = [];
    var shapeDefs = [
      new THREE.IcosahedronGeometry(0.5, 0),
      new THREE.TorusGeometry(0.42, 0.14, 14, 40),
      new THREE.BoxGeometry(0.62, 0.62, 0.62),
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.TorusKnotGeometry(0.32, 0.1, 90, 14),
      new THREE.DodecahedronGeometry(0.5, 0)
    ];
    var shapeCount = Math.round(16 * QUALITY);
    for (var i = 0; i < shapeCount; i++) {
      var m = glassSolid(shapeDefs[i % shapeDefs.length], i % 3 === 0 ? C.cyan : C.bright, 0.55 + Math.random() * 0.3);
      // Weighted to the mascot's side of the frame so the headline stays clean
      var side = Math.random() < 0.78 ? 1 : -1;
      m.position.set(
        side * (3.5 + Math.random() * 12),
        (Math.random() - 0.5) * 12,
        -Math.random() * 40 - 2
      );
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      m.userData.spin = (Math.random() - 0.5) * 0.5;
      m.userData.depth = 0.4 + Math.random() * 0.9;
      world.add(m);
      shapes.push(m);
    }

    // Light trails streaking through the scene
    var trails = new THREE.Group();
    world.add(trails);
    for (var k = 0; k < Math.round(10 * QUALITY); k++) {
      var tl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 3 + Math.random() * 5, 6),
        new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      tl.rotation.x = Math.PI / 2;
      tl.position.set((Math.random() - 0.5) * 26, (Math.random() - 0.5) * 14, -Math.random() * 45);
      trails.add(tl);
    }

    var heroSection = heroEl.closest('.hero') || heroEl;
    st.update = function (t, dt) {
      // Scroll drives a forward camera flight through the field
      var sc = window.scrollY || 0;
      var p = Math.min(1, sc / (window.innerHeight * 1.4));
      st.camera.position.z = 9 - p * 7.5;
      st.camera.position.y = p * 1.4;
      st.camera.rotation.x = -p * 0.12;

      mascot.update(t, dt);
      mascot.group.position.z = -p * 6;
      mascot.group.position.y = heroAnchor.y + Math.sin(t * 0.75) * 0.18 - p * 0.8;
      ringGroup.position.copy(mascot.group.position);

      r1.rotation.z += dt * 0.25;
      r2.rotation.y += dt * 0.18;
      r3.rotation.x += dt * 0.12;

      for (var i = 0; i < shapes.length; i++) {
        var s = shapes[i];
        s.rotation.x += dt * s.userData.spin * 0.6;
        s.rotation.y += dt * s.userData.spin;
        s.position.x += pointer.x * s.userData.depth * 0.006;
        s.position.y += (-pointer.y * s.userData.depth * 0.004);
      }

      trails.children.forEach(function (tl) {
        tl.position.z += dt * 9;
        if (tl.position.z > 6) tl.position.z = -46;
      });

      stars.rotation.y = t * 0.008 + pointer.x * 0.06;
      stars.rotation.x = pointer.y * 0.04;
      dust.rotation.y = -t * 0.014;

      // Parallax on the whole world
      world.position.x += (-pointer.x * 0.7 - world.position.x) * 0.05;
      world.position.y += (pointer.y * 0.4 - world.position.y) * 0.05;
    };
  }

  /* ============================================================
     SCENE 02 — PLANET: the digital ecosystem the camera approaches
     ============================================================ */
  var planetEl = document.getElementById('scene-planet');
  if (planetEl) {
    var ps = new Stage(planetEl, { fov: 45, z: 20, fogDensity: 0.016 });
    lightRig(ps.scene, 0.62);

    var pWorld = new THREE.Group();
    ps.scene.add(pWorld);
    pWorld.add(createStars(1100, 60, 0.08, 0xc7ddff, 0.8));

    var system = new THREE.Group();
    system.position.y = -3.4;
    pWorld.add(system);

    var planet = new THREE.Group();
    system.add(planet);

    var core = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, isMobile ? 48 : 96, isMobile ? 48 : 96),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b2f8f, roughness: 0.62, metalness: 0.3,
        clearcoat: 0.4, clearcoatRoughness: 0.6,
        emissive: 0x081a4d, emissiveIntensity: 0.8
      })
    );
    planet.add(core);

    // Data grid over the surface
    var grid = new THREE.Mesh(
      new THREE.SphereGeometry(4.27, 44, 30),
      new THREE.MeshBasicMaterial({ color: C.cyan, wireframe: true, transparent: true, opacity: 0.16 })
    );
    planet.add(grid);

    // Atmosphere shell
    var atmo = new THREE.Mesh(
      new THREE.SphereGeometry(5.15, 48, 48),
      new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.055, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    planet.add(atmo);

    // Orbital rings
    var orb1 = ring(6.4, 0.02, C.cyan, 0.45); orb1.rotation.x = Math.PI / 2.2;
    var orb2 = ring(7.6, 0.014, C.bright, 0.32); orb2.rotation.set(Math.PI / 1.9, 0.4, 0.3);
    planet.add(orb1, orb2);

    // Satellites = the disciplines orbiting the ecosystem
    var sats = [];
    var satGeos = [
      new THREE.BoxGeometry(0.7, 0.5, 0.06),        // websites
      new THREE.IcosahedronGeometry(0.38, 0),        // AI
      new THREE.BoxGeometry(0.32, 0.6, 0.07),        // mobile apps
      new THREE.TorusGeometry(0.3, 0.1, 12, 32),     // branding
      new THREE.ConeGeometry(0.32, 0.62, 24),        // marketing
      new THREE.OctahedronGeometry(0.4, 0)           // seo
    ];
    for (var si = 0; si < satGeos.length; si++) {
      var sat = glassSolid(satGeos[si], si % 2 ? C.cyan : C.bright, 0.85);
      var orbitR = 6.1 + (si % 3) * 1.15;
      sat.userData = {
        r: orbitR,
        a: (si / satGeos.length) * Math.PI * 2,
        speed: 0.12 + (si % 3) * 0.05,
        tilt: (si % 2 ? 0.35 : -0.22),
        yOff: (si % 3 - 1) * 1.1
      };
      system.add(sat);
      sats.push(sat);
    }

    var universeSection = document.querySelector('.universe') || planetEl;
    ps.update = function (t, dt) {
      var p = sectionProgress(universeSection);
      ps.progress = p;

      // Camera slowly approaches the planet as the section scrolls
      ps.camera.position.z = 23 - p * 11;
      ps.camera.position.y = 1.2 - p * 0.6;
      ps.camera.lookAt(0, -1.6, 0);

      planet.rotation.y += dt * 0.06;
      grid.rotation.y -= dt * 0.03;
      grid.rotation.x = Math.sin(t * 0.2) * 0.05;
      orb1.rotation.z += dt * 0.05;
      orb2.rotation.z -= dt * 0.04;

      for (var i = 0; i < sats.length; i++) {
        var s = sats[i], u = s.userData;
        u.a += dt * u.speed;
        s.position.set(
          Math.cos(u.a) * u.r,
          Math.sin(u.a * 0.8) * 1.5 + u.yOff,
          Math.sin(u.a) * u.r * Math.cos(u.tilt)
        );
        s.rotation.y += dt * 0.6;
        s.rotation.x += dt * 0.25;
      }

      pWorld.rotation.y += (pointer.x * 0.22 - pWorld.rotation.y) * 0.04;
      pWorld.rotation.x += (pointer.y * 0.12 - pWorld.rotation.x) * 0.04;
    };
  }

  /* ============================================================
     SCENE 03 — MASCOT MOMENT: it floats toward you and waves
     ============================================================ */
  var mmEl = document.getElementById('scene-mascot');
  if (mmEl) {
    var ms = new Stage(mmEl, { fov: 42, z: 11, fogDensity: 0.03 });
    lightRig(ms.scene, 1.05);
    ms.scene.add(createStars(700, 34, 0.07, 0xcfe3ff, 0.75));

    var hero2 = createMascot({ scale: isMobile ? 0.85 : 1.0, faceForward: true, lookStrength: 1.2, baseY: -2.9 });
    ms.scene.add(hero2.group);

    var halo = ring(3.4, 0.014, C.cyan, 0.5);
    halo.rotation.x = 1.35;
    halo.position.y = -2.9;
    ms.scene.add(halo);
    var halo2 = ring(4.3, 0.01, C.blue, 0.32);
    halo2.rotation.set(1.1, 0.4, 0);
    halo2.position.y = -2.9;
    ms.scene.add(halo2);

    var section = mmEl.closest('.mascot-moment') || mmEl;
    var waved = false;
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !waved) { waved = true; hero2.waveT = 0; }
    }, { threshold: 0.5 });
    io.observe(section);

    ms.update = function (t, dt) {
      var p = sectionProgress(section);
      // Drifts toward the viewer through the middle of the section
      ms.camera.position.z = 12.5 - Math.sin(Math.min(1, Math.max(0, p)) * Math.PI) * 3.2;
      ms.camera.position.y = 0.2;
      ms.camera.lookAt(0, 0.2, 0);
      hero2.group.position.z = -3.4 + Math.sin(t * 0.5) * 0.3;
      hero2.update(t, dt);

      if (hero2.waveT != null) {
        hero2.waveT += dt;
        var w = hero2.waveT;
        // Ease in, hold, ease out — an elegant greeting, not a cartoon flap
        hero2.wave = w < 0.5 ? w / 0.5 : (w < 2.2 ? 1 : Math.max(0, 1 - (w - 2.2) / 0.6));
        if (w > 3) { hero2.wave = 0; hero2.waveT = null; }
      }

      halo.rotation.z += dt * 0.16;
      halo2.rotation.z -= dt * 0.1;
      halo.position.y = halo2.position.y = -2.9 + Math.sin(t * 0.75) * 0.18;
    };
  }

  /* ============================================================
     SCENE 04 — CONTACT PORTAL: mascot receives your transmission
     ============================================================ */
  var portalEl = document.getElementById('scene-portal');
  if (portalEl) {
    var cs = new Stage(portalEl, { fov: 44, z: 10, fit: 320, fogDensity: 0.03 });
    lightRig(cs.scene, 1);
    cs.scene.add(createStars(600, 30, 0.065, 0xc9dcff, 0.7));

    var courier = createMascot({ scale: 1.15, lookStrength: 1.3 });
    cs.scene.add(courier.group);

    // Portal gate behind the mascot
    var gate = new THREE.Group();
    gate.position.copy(courier.group.position);
    gate.position.z = -2.4;
    cs.scene.add(gate);
    var gRings = [];
    for (var gi = 0; gi < 4; gi++) {
      var gr = ring(1.8 + gi * 0.55, 0.012 - gi * 0.001, gi % 2 ? C.cyan : C.bright, 0.4 - gi * 0.07);
      gate.add(gr);
      gRings.push(gr);
    }

    var packets = new THREE.Group();
    cs.scene.add(packets);
    var sending = 0;

    // Park the courier in the open lower-right of the section, whatever its size
    cs.onResize = function (w, h) {
      if (!w || !h) return;
      var worldH = 2 * cs.camera.position.z * Math.tan((cs.camera.fov * Math.PI / 180) / 2);
      var worldW = worldH * (w / h);
      var x = -worldW * 0.24;
      var y = -worldH * 0.06;
      courier.group.position.x = x;
      courier.group.position.y = y;
      courier.group.userData.baseY = y;
      gate.position.set(x, y, -2.4);
    };
    cs.onResize(portalEl.clientWidth, portalEl.clientHeight);

    window.BLUO_TRANSMIT = function () {
      sending = 1;
      courier.waveT = 0;
      // Launch data packets toward the mascot
      for (var i = 0; i < 26; i++) {
        var pk = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.09, 0.5),
          new THREE.MeshBasicMaterial({ color: i % 2 ? C.cyan : 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })
        );
        pk.position.set(
          courier.group.position.x - (3 + Math.random() * 4),
          courier.group.position.y + (Math.random() - 0.5) * 2.4,
          Math.random() * 1.5
        );
        pk.userData.speed = 4 + Math.random() * 5;
        pk.userData.delay = Math.random() * 0.7;
        packets.add(pk);
      }
    };

    cs.update = function (t, dt) {
      courier.update(t, dt);
      courier.group.position.y = (courier.group.userData.baseY || 0) + Math.sin(t * 0.75) * 0.18;
      if (courier.waveT != null) {
        courier.waveT += dt;
        var w = courier.waveT;
        courier.wave = w < 0.4 ? w / 0.4 : (w < 1.8 ? 1 : Math.max(0, 1 - (w - 1.8) / 0.5));
        if (w > 2.5) { courier.wave = 0; courier.waveT = null; }
      }
      courier.pulse(sending);
      if (sending > 0) sending = Math.max(0, sending - dt * 0.4);

      gate.position.y = courier.group.position.y;
      for (var i = 0; i < gRings.length; i++) {
        gRings[i].rotation.z += dt * (0.08 + i * 0.05) * (i % 2 ? 1 : -1);
        gRings[i].scale.setScalar(1 + Math.sin(t * 1.4 + i) * 0.02 + sending * 0.08);
      }

      for (var j = packets.children.length - 1; j >= 0; j--) {
        var pk = packets.children[j];
        if (pk.userData.delay > 0) { pk.userData.delay -= dt; continue; }
        pk.position.x += dt * pk.userData.speed;
        pk.position.y += (courier.group.position.y - pk.position.y) * dt * 2.2;
        pk.material.opacity -= dt * 0.5;
        if (pk.position.x > courier.group.position.x || pk.material.opacity <= 0) {
          packets.remove(pk);
          pk.geometry.dispose();
          pk.material.dispose();
        }
      }

      cs.scene.rotation.y += (pointer.x * 0.1 - cs.scene.rotation.y) * 0.04;
    };
  }

  /* ============================================================
     SCENE 05 — ABOUT: the mascot travels the IDEA→GROW timeline
     ============================================================ */
  var journeyEl = document.getElementById('scene-journey');
  if (journeyEl) {
    var js = new Stage(journeyEl, { fov: 46, z: 9, fit: 260, fogDensity: 0.026 });
    lightRig(js.scene, 1);
    js.scene.add(createStars(700, 36, 0.07, 0xcadeff, 0.75));

    var traveller = createMascot({ scale: 1.05 });
    js.scene.add(traveller.group);

    // Five waypoints, one per stage of the process
    var stageGeos = [
      new THREE.IcosahedronGeometry(0.62, 0),
      new THREE.TorusGeometry(0.46, 0.15, 14, 36),
      new THREE.BoxGeometry(0.85, 0.85, 0.85),
      new THREE.ConeGeometry(0.5, 0.95, 26),
      new THREE.OctahedronGeometry(0.66, 0)
    ];
    var stagesGroup = new THREE.Group();
    js.scene.add(stagesGroup);
    var stageMeshes = [];
    for (var q = 0; q < stageGeos.length; q++) {
      var sm = glassSolid(stageGeos[q], q % 2 ? C.cyan : C.bright, 0.75);
      sm.position.set(q * 7 - 14, Math.sin(q) * 0.7, -1.5);
      stagesGroup.add(sm);
      stageMeshes.push(sm);
      var halo3 = ring(1.15, 0.008, C.cyan, 0.35);
      halo3.position.copy(sm.position);
      halo3.rotation.x = 1.2;
      stagesGroup.add(halo3);
    }

    var journeySection = journeyEl.closest('.journey') || journeyEl;
    js.update = function (t, dt) {
      var p = sectionProgress(journeySection);
      var x = -14 + p * 28;
      traveller.update(t, dt);
      traveller.group.position.x = x;
      js.camera.position.x = x + 1.2;
      js.camera.position.y = 0.2;
      js.camera.lookAt(x + 1.2, 0, -2);

      for (var i = 0; i < stageMeshes.length; i++) {
        stageMeshes[i].rotation.y += dt * 0.4;
        stageMeshes[i].rotation.x += dt * 0.16;
        stageMeshes[i].position.y = Math.sin(t * 0.8 + i) * 0.3 + Math.sin(i) * 0.7;
      }
    };
  }

  /* ============================================================
     SCENE 06 — Interior page ambience (light, cheap)
     ============================================================ */
  // Several pages carry an ambient field, so this one runs per instance.
  document.querySelectorAll('[data-scene="ambient"]').forEach(function (ambEl) {
    var as = new Stage(ambEl, { fov: 50, z: 12, fit: 620, fogDensity: 0.03 });
    lightRig(as.scene, 1.15);
    var aStars = createStars(800, 34, 0.07, 0xc9dcff, 0.8);
    as.scene.add(aStars);

    var aShapes = new THREE.Group();
    as.scene.add(aShapes);
    var aGeos = [
      new THREE.IcosahedronGeometry(0.55, 0),
      new THREE.TorusGeometry(0.4, 0.13, 12, 32),
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.BoxGeometry(0.6, 0.6, 0.6)
    ];
    for (var ai = 0; ai < Math.round(9 * QUALITY); ai++) {
      var am = glassSolid(aGeos[ai % aGeos.length], ai % 2 ? C.cyan : C.bright, 0.7);
      var aSide = Math.random() < 0.75 ? 1 : -1;
      am.position.set(aSide * (4 + Math.random() * 9), (Math.random() - 0.5) * 9, -Math.random() * 16);
      am.userData.spin = (Math.random() - 0.5) * 0.5;
      aShapes.add(am);
    }

    var guide = null;
    if (ambEl.dataset.mascot === 'true') {
      guide = createMascot({ scale: isMobile ? 0.85 : 1.1 });
      guide.group.position.set(isMobile ? 0 : 5.4, isMobile ? -2.6 : -1.1, 1.5);
      as.scene.add(guide.group);
    }

    as.update = function (t, dt) {
      aStars.rotation.y = t * 0.01 + pointer.x * 0.05;
      aShapes.children.forEach(function (m) {
        m.rotation.x += dt * m.userData.spin * 0.6;
        m.rotation.y += dt * m.userData.spin;
      });
      aShapes.position.x += (-pointer.x * 0.6 - aShapes.position.x) * 0.05;
      aShapes.position.y += (pointer.y * 0.35 - aShapes.position.y) * 0.05;
      if (guide) {
        guide.update(t, dt);
        guide.group.position.y = (isMobile ? -2.6 : -1.1) + Math.sin(t * 0.75) * 0.18;
      }
      as.camera.position.y = -(window.scrollY || 0) * 0.0018;
    };
  });
})();
