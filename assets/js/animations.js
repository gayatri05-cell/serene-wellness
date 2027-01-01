/* ==========================================================
   Serene – GSAP animations
   Needs: gsap, ScrollTrigger (Lenis is optional)
   Everything is wrapped in matchMedia, so visitors who ask
   their OS for reduced motion simply get the static page.
   ========================================================== */
(function () {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isSmall = function () { return window.innerWidth < 768; };

  /* wrap each word of a heading so it can rise out of a mask */
  function splitWords(el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    return text.split(/\s+/).map(function (word, i, all) {
      var outer = document.createElement('span');
      var inner = document.createElement('span');
      outer.className = 'split-word';
      outer.setAttribute('aria-hidden', 'true');
      inner.textContent = word;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < all.length - 1) el.appendChild(document.createTextNode(' '));
      return inner;
    });
  }

  /* image drifts inside its own frame */
  function parallaxInside(img, frame) {
    gsap.fromTo(img,
      { yPercent: -8, scale: 1.2 },
      {
        yPercent: 8, scale: 1.2, ease: 'none',
        scrollTrigger: { trigger: frame || img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
  }

  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', function () {

    /* ---------- smooth scrolling ---------- */
    var lenis, tick;
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on('scroll', ScrollTrigger.update);
      tick = function (t) { lenis.raf(t * 1000); };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    /* ---------- scroll progress bar ---------- */
    gsap.to('.scroll-progress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });

    /* ---------- sticky nav: hides going down, returns going up ---------- */
    var nav = $('.navbar');
    var collapse = $('#navbarSupportedContent');
    var navHidden = false;
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var y = self.scroll();
        nav.classList.toggle('is-scrolled', y > 40);
        var menuOpen = collapse && collapse.classList.contains('show');
        var hide = self.direction === 1 && y > 240 && !menuOpen;
        if (hide !== navHidden) {
          navHidden = hide;
          gsap.to(nav, { yPercent: hide ? -100 : 0, duration: 0.45, ease: 'power3.out', overwrite: true });
        }
      }
    });

    /* ---------- intro (plays once on load) ---------- */
    var intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    var playIntro = function () { intro.play(); };
    window.addEventListener('serene:ready', playIntro, { once: true });
    setTimeout(playIntro, 4000); /* safety if modern.js is missing */
    intro
      .from('.navbar .nav-item, .navbar-toggler', {
        y: -24, opacity: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform,opacity'
      })
      .fromTo('.main-slider',
        { clipPath: 'inset(0% 0% 100% 0% round 30px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 30px)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath' },
        0.1)
      .from('.main-slider img', { scale: 1.18, duration: 1.8 }, 0.1)
      .from('.hero-copy .about-text, .hero-copy .btn', {
        y: 40, opacity: 0, duration: 1, stagger: 0.15, clearProps: 'transform,opacity'
      }, 0.9)
      .from('.deco', { scale: 0, duration: 1.4, stagger: 0.2, ease: 'power2.out' }, 0.3);

    /* ---------- hero: slider lags behind as you scroll ---------- */
    gsap.to('.main-slider', {
      y: 40, scale: 0.95, ease: 'none',
      scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* ---------- generic parallax: any element with data-parallax="px" ---------- */
    $$('[data-parallax]').forEach(function (el) {
      var section = el.closest('section') || el;
      var d = parseFloat(el.getAttribute('data-parallax')) * (isSmall() ? 0.4 : 1);
      gsap.fromTo(el, { y: -d / 2 }, {
        y: d / 2, ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: function () {
            return section.getBoundingClientRect().top + window.scrollY < window.innerHeight * 0.5
              ? 'top top' : 'top bottom';
          },
          end: 'bottom top',
          scrub: true
        }
      });
    });

    /* ---------- marquee: speeds up with scroll velocity ---------- */
    var track = $('.marquee-track');
    if (track) {
      var loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
      var boost = 0, dir = 1;
      ScrollTrigger.create({
        onUpdate: function (self) {
          dir = self.direction;
          boost = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        }
      });
      gsap.ticker.add(function () {
        boost *= 0.92;
        loop.timeScale(dir * (1 + boost));
      });
    }

    /* ---------- feature section: photo drifts, cards rise ---------- */
    gsap.fromTo('.bg-parallax', { yPercent: -10 }, {
      yPercent: 10, ease: 'none',
      scrollTrigger: { trigger: '.bg-img', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.from('.feature-card', {
      y: 90, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.15, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.bg-img .container', start: 'top 80%' }
    });

    /* ---------- headings: words rise out of a mask ---------- */
    $$('h2').forEach(function (h) {
      var words = splitWords(h);
      gsap.from(words, {
        yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.06,
        scrollTrigger: { trigger: h, start: 'top 88%' }
      });
    });
    $$('h2 + p, .about-us-box p').filter(function (p) {
      return !p.closest('.experience-section, .testimonial-section, .retreat-section'); /* modern.js scrubs these */
    }).forEach(function (p) {
      gsap.from(p, {
        y: 30, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: p, start: 'top 90%' }
      });
    });

    /* ---------- about: images unveil, then drift at different speeds ---------- */
    $$('.about-section img').forEach(function (img) {
      gsap.fromTo(img,
        { clipPath: 'inset(0% 0% 100% 0% round 16px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath',
          scrollTrigger: { trigger: img, start: 'top 85%' }
        });
    });

    /* ---------- experience: green panel widens as it arrives ---------- */
    gsap.fromTo('.experience-section',
      { clipPath: 'inset(0% 6% 0% 6% round 56px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.experience-section', start: 'top 95%', end: 'top 25%', scrub: true }
      });
    gsap.from('.experience-section .row.mt-5 > div', {
      y: 80, opacity: 0, scale: 0.92, duration: 1, ease: 'power3.out', stagger: 0.12,
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.experience-section .row.mt-5', start: 'top 80%' }
    });
    $$('.experience-section .img-mask img').forEach(function (img) { parallaxInside(img); });

    /* ---------- testimonials: three columns, three speeds ---------- */
    var cards = $$('.testimonial-card');
    gsap.set(cards, { opacity: 0, y: 50 });
    ScrollTrigger.batch(cards, {
      start: 'top 92%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true,
          clearProps: 'transform,opacity'
        });
      }
    });
    var cols = $$('.testimonial-section .row.mt-5 > div');
    if (cols.length === 3 && !isSmall()) {
      var colTrigger = { trigger: '.testimonial-section', start: 'top bottom', end: 'bottom top', scrub: true };
      gsap.fromTo(cols[0], { y: 0 },  { y: -30, ease: 'none', scrollTrigger: colTrigger });
      gsap.fromTo(cols[1], { y: 70 }, { y: -50, ease: 'none', scrollTrigger: colTrigger });
      gsap.fromTo(cols[2], { y: 0 },  { y: -30, ease: 'none', scrollTrigger: colTrigger });
    }

    /* ---------- retreats ---------- */
    gsap.timeline({ scrollTrigger: { trigger: '.retreat-section .row.mt-5', start: 'top 78%' } })
      .from('.retreat-card', {
        y: 80, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.15, clearProps: 'transform,opacity'
      }, 0)
      .from('.location-badge', {
        scale: 0, opacity: 0, transformOrigin: 'left top', duration: 0.6, ease: 'back.out(2)', stagger: 0.15,
        clearProps: 'transform,opacity'
      }, 0.5);
    $$('.card-img-wrap img').forEach(function (img) { parallaxInside(img); });

    /* ---------- other pages: photos drift inside their frames ---------- */
    $$('.retreat-detail-img-wrap img, .retreat-hero .img-mask img, .contact-hero .img-mask img, .detail-hero .img-mask img').forEach(function (img) {
      parallaxInside(img, img.closest('.retreat-detail-img-wrap, .img-mask'));
    });

    /* ---------- footer ---------- */
    gsap.from('footer .container > .row > div', {
      y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: 'footer .container', start: 'top 90%' }
    });
    gsap.from('.social-media-link', {
      scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.08, clearProps: 'transform',
      scrollTrigger: { trigger: '.social-media-link', start: 'top 95%' }
    });

    /* cleanup if the visitor switches reduced-motion on while the page is open */
    return function () {
      if (tick) gsap.ticker.remove(tick);
      if (lenis) lenis.destroy();
    };
  });

  /* images change layout height once loaded – re-measure every trigger */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();