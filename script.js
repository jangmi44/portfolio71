(function () {
  'use strict';

  var header = document.querySelector('.header');
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelectorAll('.nav-list a');
  var contactForm = document.getElementById('contactForm');
  var bokehCanvas = document.getElementById('introBokeh');
  var prefersReducedMotion = false;
  try {
    prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    prefersReducedMotion = false;
  }

  // Mobile nav toggle
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      header.classList.toggle('is-open');
      document.body.style.overflow = header.classList.contains('is-open') ? 'hidden' : '';
    });
  }

  // Close nav when a link is clicked (mobile)
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      header.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });

  // Contact form submit
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('name').value.trim();
      var email = document.getElementById('email').value.trim();
      var message = document.getElementById('message').value.trim();
      if (!name || !email || !message) return;
      // Here you could send to a server or mailto
      alert('메시지가 전송되었습니다. 감사합니다.\n\nName: ' + name + '\nEmail: ' + email);
      contactForm.reset();
    });
  }

  // Optional: slight header background on scroll
  window.addEventListener('scroll', function () {
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  });

  // Hero bokeh (quiet moving lights)
  function initBokeh() {
    if (!bokehCanvas) return;
    if (prefersReducedMotion) return;

    var ctx = bokehCanvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    var dpr = Math.max(1, window.devicePixelRatio || 1);
    var w = 0;
    var h = 0;
    var rafId = 0;
    var started = false;

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function resize() {
      var rect = bokehCanvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      bokehCanvas.width = Math.floor(w * dpr);
      bokehCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var colors = [
      'rgba(34,197,94,0.24)',    // green
      'rgba(34,197,94,0.16)',    // green soft
      'rgba(255,105,180,0.18)',  // pink
      'rgba(255,214,98,0.16)',   // yellow
      'rgba(120,220,255,0.12)',  // sky
      'rgba(180,140,255,0.10)',  // violet
      'rgba(255,255,255,0.06)'   // white
    ];

    var blobs = [];
    function seed() {
      blobs = [];
      var count = Math.max(14, Math.min(26, Math.round((w * h) / 70000)));
      for (var i = 0; i < count; i++) {
        blobs.push({
          x: rand(-w * 0.1, w * 1.1),
          y: rand(-h * 0.1, h * 1.1),
          r: rand(135, 420),
          vx: rand(-0.18, 0.18),
          vy: rand(-0.14, 0.14),
          a: rand(0.12, 0.28),
          c: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    function drawBlob(b) {
      var g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      // brighter core + soft falloff (more visible)
      g.addColorStop(0, b.c);
      g.addColorStop(0.25, 'rgba(255,255,255,' + (b.a * 0.22).toFixed(4) + ')');
      g.addColorStop(0.6, 'rgba(255,255,255,' + (b.a * 0.08).toFixed(4) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    var last = 0;
    function tick(t) {
      rafId = window.requestAnimationFrame(tick);

      // Throttle a bit for calm movement
      if (t - last < 16) return;
      last = t;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1;

      for (var i = 0; i < blobs.length; i++) {
        var b = blobs[i];
        b.x += b.vx;
        b.y += b.vy;

        // very subtle drift back toward center
        b.vx += (w * 0.5 - b.x) * 0.0000016;
        b.vy += (h * 0.5 - b.y) * 0.0000016;

        // wrap around edges softly
        if (b.x < -b.r) b.x = w + b.r;
        if (b.x > w + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = h + b.r;
        if (b.y > h + b.r) b.y = -b.r;

        drawBlob(b);
      }
    }

    function start() {
      resize();
      seed();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
      started = true;
    }

    function stop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // Pause when tab not visible
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    window.addEventListener('resize', function () {
      resize();
      seed();
    });

    // Ensure layout is ready (some browsers may report 0 size initially)
    window.requestAnimationFrame(function () {
      start();
      setTimeout(function () {
        if (!started || w <= 2 || h <= 2) start();
      }, 250);
    });
  }

  initBokeh();
})();
