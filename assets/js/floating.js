/* ==========================================================
   Serene – floating objects
   - botanical SVGs placed around the sections
   - each one: scroll parallax + scroll rotation (outer layer),
     mouse depth (middle layer), idle bobbing (the svg itself)
   - circular badge that spins as you scroll
   Needs: gsap + ScrollTrigger. Skipped for reduced-motion users.
   ========================================================== */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var COLORS = {
    sage:  '#5b7246',
    moss:  '#354525',
    mint:  '#a7b98a',
    lime:  '#e5ebaf',
    blush: '#eebfb0',
    cream: '#fbf7e8'
  };

  /* ---------- SVG shapes (viewBox is 100 wide) ---------- */
  var LEAF_SMALL = 'M0 0C14 -11 28 -9 38 0C28 9 14 11 0 0Z';
  var SHAPES = {
    leaf: function (c) {
      return '<svg viewBox="0 0 100 100"><path d="M50 4C84 26 90 64 50 96C10 64 16 26 50 4Z" fill="' + c + '"/>' +
             '<path d="M50 20V90" stroke="rgba(255,255,255,.45)" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
    },
    petal: function (c) {
      return '<svg viewBox="0 0 100 100"><path d="M50 4C80 28 80 72 50 96C20 72 20 28 50 4Z" fill="' + c + '"/>' +
             '<path d="M50 14C62 34 62 62 50 84" stroke="rgba(255,255,255,.4)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    },
    lotus: function (c) {
      var p = 'M50 92C36 72 36 42 50 14C64 42 64 72 50 92Z';
      return '<svg viewBox="0 0 100 100">' +
        '<g fill="' + c + '">' +
        '<path d="' + p + '" transform="rotate(-62 50 92)" opacity=".5"/>' +
        '<path d="' + p + '" transform="rotate(62 50 92)" opacity=".5"/>' +
        '<path d="' + p + '" transform="rotate(-32 50 92)" opacity=".75"/>' +
        '<path d="' + p + '" transform="rotate(32 50 92)" opacity=".75"/>' +
        '<path d="' + p + '"/></g></svg>';
    },
    branch: function (c) {
      var out = '<svg viewBox="0 0 100 200"><path d="M50 200C47 140 54 80 50 8" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
      [150, 112, 76, 44].forEach(function (y, i) {
        var s = 1 - i * 0.12;
        out += '<path d="' + LEAF_SMALL + '" fill="' + c + '" transform="translate(50 ' + y + ') rotate(-32) scale(' + s + ')"/>';
        out += '<path d="' + LEAF_SMALL + '" fill="' + c + '" transform="translate(50 ' + (y - 14) + ') rotate(-148) scale(' + s + ')"/>';
      });
      out += '<path d="' + LEAF_SMALL + '" fill="' + c + '" transform="translate(50 12) rotate(-90) scale(.7)"/></svg>';
      return out;
    },
    sparkle: function (c) {
      return '<svg viewBox="0 0 100 100"><path d="M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z" fill="' + c + '"/></svg>';
    },
    ring: function (c) {
      return '<svg viewBox="0 0 100 100" fill="none" stroke="' + c + '">' +
             '<circle cx="50" cy="50" r="47" stroke-width="1.5"/>' +
             '<circle cx="50" cy="50" r="35" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/></svg>';
    },
    badge: function () {
      return '<svg viewBox="0 0 160 160">' +
        '<defs><path id="serene-badge-path" d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1 -120 0"/></defs>' +
        '<circle cx="80" cy="80" r="78" fill="' + COLORS.cream + '"/>' +
        '<text font-family="Lora, serif" font-size="12" font-weight="600" fill="' + COLORS.moss + '">' +
        '<textPath href="#serene-badge-path" textLength="368" lengthAdjust="spacing">WELLNESS RETREAT • SERENE • FOR WOMEN •</textPath></text>' +
        '<circle cx="80" cy="80" r="32" fill="' + COLORS.sage + '"/>' +
        '<path d="M80 62C94 72 96 90 80 100C64 90 66 72 80 62Z" fill="' + COLORS.cream + '"/>' +
        '<path d="M80 70V96" stroke="' + COLORS.sage + '" stroke-width="2" stroke-linecap="round"/></svg>';
    }
  };

  /* ---------- where things go ----------
     s: host section   d: px travelled over the section   rot: degrees turned
     depth: mouse sensitivity   min: smallest screen width it appears on      */
  var OBJECTS = [
    /* retreats page */
    { s: '.retreat-hero', t: 'leaf',    c: 'sage',  w: 64, top: '6%',   right: '5%', d: 140, rot: 50, depth: 1,  min: 768 },
    { s: '.retreat-hero', t: 'sparkle', c: 'blush', w: 28, top: '10%',  left: '6%',  d: -70, rot: 90, depth: .8, min: 768 },
    { s: '#inclusions',   t: 'sparkle', c: 'cream', w: 28, top: '6%',   left: '4%',  d: -50, rot: 90, depth: .8, min: 768 },
    { s: '#inclusions',   t: 'lotus',   c: 'lime',  w: 90, bottom: '4%', right: '3%', d: -60, rot: 10, o: .8, depth: .4, min: 992 },
    { s: '#reserve-section', t: 'lotus', c: 'blush', w: 100, top: '-3%', right: '-5%', d: 90,  rot: 12,  depth: .5, min: 1200 },
    { s: '#reserve-section', t: 'leaf',  c: 'sage',  w: 64,  top: '30%', left: '-5%',  d: -130, rot: -60, depth: 1,  min: 1200 },
    /* contact page */
    { s: '.contact-hero', t: 'leaf',    c: 'mint',  w: 70, bottom: '8%', left: '2%',  d: -110, rot: 40, depth: .9, min: 1200 },
    { s: '.contact-hero', t: 'sparkle', c: 'blush', w: 26, top: '12%',   right: '4%', d: 80,   rot: 90, depth: .8, min: 768 },
    { s: '#contact-form-section', t: 'sparkle', c: 'sage', w: 24, top: '4%', right: '4%', d: -60, rot: 90, depth: .8, min: 768 },
    { s: '.faq', t: 'leaf', c: 'sage', w: 64, top: '30%', left: '-6%', d: -120, rot: -50, depth: 1, min: 1200 },
    /* about page */
    { s: '.about-hero', t: 'leaf',    c: 'mint',  w: 70, bottom: '6%', left: '3%', d: -100, rot: 40, depth: .9, min: 1200 },
    { s: '.about-hero', t: 'sparkle', c: 'blush', w: 28, top: '10%',   left: '46%', d: 60,  rot: 90, depth: .8, min: 992 },
    /* retreat detail page */
    { s: '.detail-hero',   t: 'leaf',    c: 'sage',  w: 64, top: '6%',     right: '4%', d: 140, rot: 50, depth: 1,  min: 768 },
    { s: '.detail-hero',   t: 'sparkle', c: 'blush', w: 28, bottom: '12%', left: '4%',  d: -70, rot: 90, depth: .8, min: 768 },
    { s: '.detail-others', t: 'lotus',   c: 'cream', w: 90, top: '4%',     left: '3%',  d: 60,  rot: -10, depth: .4, min: 992 },
    /* home page */
    /* hero: below the photos, in the empty corners */
    { s: '.hero-section', t: 'branch',  c: 'mint',  w: 120, h: 240, left: '1%',   bottom: '5%', d: -90,  rot: 6,   depth: .5, origin: '50% 100%', min: 992 },
    { s: '.hero-section', t: 'lotus',   c: 'blush', w: 90,  bottom: '4%', right: '4%',  d: -60,  rot: -8,  depth: .4, min: 992 },
    { s: '.hero-section', t: 'sparkle', c: 'blush', w: 26,  top: '62%',   left: '16%',  d: -80,  rot: 90,  depth: .8, min: 768 },
    { s: '.hero-section', t: 'petal',   c: 'blush', w: 30,  top: '58%',   right: '15%', d: 160,  rot: 120, depth: 1,  min: 768 },

    /* about: page margins + the spinning badge on the right photo */
    { s: '.about-section', t: 'ring',  c: 'sage',  w: 120, top: '-3%',    left: '-6%',  d: 120, rot: 60,  o: .45, depth: .3, min: 1200 },
    { s: '.about-section', t: 'leaf',  c: 'mint',  w: 72,  top: '8%',     right: '-5%', d: -110, rot: 40, depth: .9, min: 1200 },
    { s: '.about-section img[data-parallax="-100"]', parent: true, t: 'badge', w: 124, bottom: '-6%', left: '-14%', d: -60, rot: 360, depth: .5, idle: false, min: 768 },

    /* experience: two small sparkles in the top corners of the green panel */
    { s: '.experience-section', t: 'sparkle', c: 'cream', w: 28, top: '5%', left: '3%',  d: -50, rot: 90,  depth: .8, min: 768 },
    { s: '.experience-section', t: 'sparkle', c: 'lime',  w: 20, top: '9%', right: '3%', d: 60,  rot: -90, depth: 1,  min: 768 },

    /* testimonials + retreats: only in the side gutters of wide screens */
    { s: '.testimonial-section', t: 'leaf',   c: 'sage',  w: 74, top: '12%', left: '-6%',  d: 150,  rot: 50,  depth: 1,  min: 1200 },
    { s: '.testimonial-section', t: 'branch', c: 'mint',  w: 64, h: 128, top: '46%', right: '-6%', d: -110, rot: -8, depth: .5, origin: '50% 100%', min: 1200 },
    { s: '.retreat-section',     t: 'lotus',  c: 'blush', w: 100, top: '-2%', right: '-5%', d: 90,   rot: 12,  depth: .5, min: 1200 },
    { s: '.retreat-section',     t: 'leaf',   c: 'sage',  w: 64, top: '34%', left: '-5%',  d: -130, rot: -60, depth: 1,  min: 1200 }
  ];

  var rand = gsap.utils.random;
  function make(cls, tag) { var e = document.createElement(tag || 'div'); e.className = cls; return e; }

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {

    var created = [];
    var mouseMovers = [];
    var small = window.innerWidth < 768;
    var k = small ? 0.65 : 1;

    /* ---------- floating objects ---------- */
    OBJECTS.forEach(function (o) {
      if (o.min && window.innerWidth < o.min) return;

      var host = document.querySelector(o.s);
      if (!host) return;
      if (o.parent) host = host.parentElement;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

      var obj = make('float-obj' + (o.t === 'badge' ? ' float-obj--badge' : ''));
      var inner = make('float-inner');
      inner.innerHTML = SHAPES[o.t](COLORS[o.c]);
      var art = inner.firstChild;
      obj.appendChild(inner);

      ['top', 'left', 'right', 'bottom'].forEach(function (side) { if (o[side]) obj.style[side] = o[side]; });
      obj.style.width = (o.w * k) + 'px';
      obj.style.height = ((o.h || o.w) * k) + 'px';
      if (o.o) obj.style.opacity = o.o;
      host.appendChild(obj);
      created.push(obj);

      /* 1. scroll: travel + rotation, with a little lag for a floaty feel */
      var d = (o.d || 0) * k, rot = o.rot || 0;
      var hostTop = host.getBoundingClientRect().top + window.scrollY;
      gsap.fromTo(obj,
        { y: -d / 2, rotation: -rot / 2 },
        {
          y: d / 2, rotation: rot / 2, ease: 'none',
          scrollTrigger: {
            trigger: host,
            start: hostTop < window.innerHeight * 0.5 ? 'top top' : 'top bottom',
            end: 'bottom top',
            scrub: 1.2
          }
        });

      /* 2. entrance */
      gsap.from(art, {
        scale: 0, opacity: 0, duration: 1.2, ease: 'back.out(1.7)',
        delay: hostTop < window.innerHeight * 0.5 ? 2.6 : 0,  /* after the preloader */
        scrollTrigger: { trigger: obj, start: 'top 96%', once: true }
      });

      /* 3. idle bobbing */
      if (o.idle !== false) {
        gsap.set(art, { transformOrigin: o.origin || '50% 50%' });
        gsap.to(art, {
          y: rand(-16, 16), rotation: rand(-9, 9),
          duration: rand(3, 5.5), ease: 'sine.inOut', yoyo: true, repeat: -1
        }).progress(Math.random());
      }

      /* 4. mouse depth */
      if (o.depth) {
        mouseMovers.push({
          depth: o.depth,
          x: gsap.quickTo(inner, 'x', { duration: 1.4, ease: 'power3' }),
          y: gsap.quickTo(inner, 'y', { duration: 1.4, ease: 'power3' }),
          lean: o.t === 'badge' ? null : gsap.quickTo(inner, 'rotation', { duration: 0.9, ease: 'power3' })
        });
      }
    });

    var onMove = null;
    if (mouseMovers.length && window.matchMedia('(hover: hover)').matches) {
      onMove = function (e) {
        var nx = e.clientX / window.innerWidth - 0.5;
        var ny = e.clientY / window.innerHeight - 0.5;
        mouseMovers.forEach(function (m) { m.x(nx * 70 * m.depth); m.y(ny * 70 * m.depth); });
      };
      window.addEventListener('mousemove', onMove, { passive: true });
    }

    /* ---------- lean: objects tilt with scroll speed, settle when you stop ---------- */
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = gsap.utils.clamp(-14, 14, self.getVelocity() / -150);
        mouseMovers.forEach(function (m) { if (m.lean) m.lean(v * m.depth); });
      }
    });
    ScrollTrigger.addEventListener('scrollEnd', function () {
      mouseMovers.forEach(function (m) { if (m.lean) m.lean(0); });
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });

    return function () {
      if (onMove) window.removeEventListener('mousemove', onMove);
      created.forEach(function (n) { n.remove(); });
    };
  });
})();