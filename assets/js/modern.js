/* ==========================================================
   Serene – modern interaction layer
   preloader curtain, custom cursor, magnetic buttons,
   3D card tilt, scroll-scrubbed paragraphs, marquee skew
   ========================================================== */
(function () {
  'use strict';
  var pre = document.querySelector('.preloader');
  var done = function () {
    if (pre) pre.remove();
    document.documentElement.classList.remove('is-loading');
    window.dispatchEvent(new Event('serene:ready'));
  };
  if (!window.gsap || !window.ScrollTrigger) return done();
  gsap.registerPlugin(ScrollTrigger);

  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var mm = gsap.matchMedia();

  /* ---------- reduced motion: no curtain, no effects ---------- */
  mm.add('(prefers-reduced-motion: reduce)', done);

  mm.add('(prefers-reduced-motion: no-preference)', function () {

    /* ---------- 1. preloader curtain ---------- */
    if (pre) {
      var word = pre.querySelector('.preloader-word span');
      gsap.timeline({ onComplete: done })
        .from(word, { yPercent: 110, duration: 0.9, ease: 'power4.out' })
        .to(word, { yPercent: -110, duration: 0.6, ease: 'power3.in' }, '+=0.35')
        .to(pre, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.2')
        .add(function () { window.dispatchEvent(new Event('serene:ready')); }, '-=0.55');
    } else { done(); }

    /* ---------- 2. paragraphs: words light up as you scroll ---------- */
    $$('.experience-section h2 + p, .testimonial-section h2 + p, .retreat-section h2 + p').forEach(function (p) {
      var text = p.textContent.trim();
      p.setAttribute('aria-label', text);
      p.textContent = '';
      var words = text.split(/\s+/).map(function (w, i, all) {
        var s = document.createElement('span');
        s.setAttribute('aria-hidden', 'true');
        s.textContent = w;
        p.appendChild(s);
        if (i < all.length - 1) p.appendChild(document.createTextNode(' '));
        return s;
      });
      gsap.fromTo(words, { opacity: 0.15 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: p, start: 'top 88%', end: 'bottom 55%', scrub: true }
      });
    });

    /* ---------- 3. marquee leans into your scroll speed ---------- */
    var track = document.querySelector('.marquee-track');
    if (track) {
      var skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
      ScrollTrigger.create({
        onUpdate: function (self) { skew(gsap.utils.clamp(-14, 14, self.getVelocity() / -110)); }
      });
      ScrollTrigger.addEventListener('scrollEnd', function () { skew(0); });
    }

    /* ---------- hover-capable devices only ---------- */
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    document.documentElement.classList.add('has-cursor');

    /* ---------- 4. custom cursor ---------- */
    var dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
    document.body.append(ring, dot);
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });
    var dx = gsap.quickTo(dot, 'x', { duration: 0.1 }),  dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    var hot = 'a, button, .btn, .owl-nav button, .owl-dot, .retreat-card, .feature-card, .testimonial-card, .about-img';
    var onMove = function (e) {
      gsap.to([dot, ring], { opacity: 1, duration: 0.3, overwrite: 'auto' });
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    };
    var onOver = function (e) { ring.classList.toggle('is-hot', !!e.target.closest(hot)); };
    var onLeave = function () { gsap.to([dot, ring], { opacity: 0, duration: 0.3 }); };
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver);
    document.documentElement.addEventListener('mouseleave', onLeave);

    /* ---------- 5. magnetic buttons ---------- */
    var magnets = $$('.btn-main, .social-media-link').map(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      var my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
      var move = function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.35);
        my((e.clientY - (r.top + r.height / 2)) * 0.35);
      };
      var out = function () { mx(0); my(0); };
      el.addEventListener('mousemove', move); el.addEventListener('mouseleave', out);
      return function () { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', out); };
    });

    /* ---------- 6. 3D tilt on cards ---------- */
    var tilts = $$('.feature-card, .retreat-card').map(function (el) {
      var move = function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, {
          rotationY: ((e.clientX - r.left) / r.width - 0.5) * 12,
          rotationX: -((e.clientY - r.top) / r.height - 0.5) * 12,
          transformPerspective: 900, duration: 0.5, ease: 'power2.out', overwrite: 'auto'
        });
      };
      var out = function () { gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' }); };
      el.addEventListener('mousemove', move); el.addEventListener('mouseleave', out);
      return function () { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', out); };
    });

    return function () {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      magnets.concat(tilts).forEach(function (off) { off(); });
      dot.remove(); ring.remove();
      document.documentElement.classList.remove('has-cursor');
    };
  });
})();