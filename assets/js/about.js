/* Serene – About page motion (works alongside animations.js + modern.js) */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  function words(el, cls) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    return text.split(/\s+/).map(function (w, i, all) {
      var inner = document.createElement('span');
      inner.textContent = w;
      inner.setAttribute('aria-hidden', 'true');
      var node = inner;
      if (cls) {
        node = document.createElement('span');
        node.className = cls;
        node.setAttribute('aria-hidden', 'true');
        node.appendChild(inner);
      }
      el.appendChild(node);
      if (i < all.length - 1) el.appendChild(document.createTextNode(' '));
      return inner;
    });
  }

  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    /* hero: headline rises word by word, photos unveil */
    var title = words(document.querySelector('.about-title'), 'split-word');
    var hero = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    hero
      .from(title, { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.07 })
      .from('.about-hero .about-text, .about-hero .btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, clearProps: 'transform,opacity' }, '-=0.6')
      .fromTo('.hero-collage img',
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, stagger: 0.2, ease: 'power4.inOut', clearProps: 'clipPath' }, 0.2)
      .from('.collage-ring', { scale: 0, opacity: 0, duration: 1.2, ease: 'back.out(1.7)' }, 0.8);
    var play = function () { hero.play(); };
    window.addEventListener('serene:ready', play, { once: true });
    setTimeout(play, 4000);

    gsap.to('.collage-ring', {
      rotation: 180, ease: 'none',
      scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* story: each word lights up as you read */
    gsap.utils.toArray('.scrub-text').forEach(function (p) {
      gsap.fromTo(words(p), { opacity: 0.15 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 50%', scrub: true }
      });
    });

    /* values: rules draw across, content follows */
    gsap.utils.toArray('.value-row').forEach(function (row) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%' } });
      tl.from(row.querySelector('.line'), { scaleX: 0, duration: 1.4, ease: 'power3.out' })
        .from(row.querySelectorAll('i, h3, p'), { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.2);
    });

    /* numbers count up */
    gsap.utils.toArray('.stat-num').forEach(function (el) {
      var o = { v: 0 }, n = parseInt(el.getAttribute('data-count'), 10);
      el.textContent = '0';
      gsap.to(o, {
        v: n, duration: 2, ease: 'power2.out',
        onUpdate: function () { el.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    /* destinations, hosts and FAQ rise in */
    [['.dest', '.dest-row'], ['.host', '.host'], ['.faq .accordion-item', '.faq .accordion']].forEach(function (p) {
      gsap.from(p[0], {
        y: 70, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: p[1], start: 'top 82%' }
      });
    });
    gsap.from('.monogram', {
      scale: 0, duration: 0.9, stagger: 0.15, ease: 'back.out(1.7)', clearProps: 'transform',
      scrollTrigger: { trigger: '.host', start: 'top 82%' }
    });
  });

  /* a day at Serene: pinned, scroll-driven dawn-to-night */
  mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', function () {
    var pin = document.querySelector('.day-pin');
    pin.classList.add('is-pinned');
    var orb = pin.querySelector('.day-orb');
    var steps = gsap.utils.toArray('.day-step');
    var dots = gsap.utils.toArray('.day-dots span');
    var CLIP_IN = 'inset(0% 0% 0% 0% round 24px)';
    var themes = [
      { bg: 'rgb(251,247,232)', ink: 'rgb(53,69,37)',   acc: 'rgb(91,114,70)',   orb: 'rgb(238,191,176)' },
      { bg: 'rgb(241,245,211)', ink: 'rgb(53,69,37)',   acc: 'rgb(91,114,70)',   orb: 'rgb(246,222,150)' },
      { bg: 'rgb(247,236,226)', ink: 'rgb(53,69,37)',   acc: 'rgb(91,114,70)',   orb: 'rgb(232,165,140)' },
      { bg: 'rgb(53,69,37)',    ink: 'rgb(251,247,232)', acc: 'rgb(229,235,175)', orb: 'rgb(251,247,232)' }
    ];
    var copy  = function (s) { return s.querySelectorAll('.day-copy > *'); };
    var media = function (s) { return s.querySelector('.day-media'); };
    var img   = function (s) { return s.querySelector('.day-media img'); };

    steps.forEach(function (s, i) {
      if (!i) return;
      gsap.set(s, { autoAlpha: 0 });
      gsap.set(media(s), { clipPath: 'inset(100% 0% 0% 0% round 24px)' });
      gsap.set(copy(s), { y: 40, opacity: 0 });
    });
    gsap.set(pin, { '--day-bg': themes[0].bg, '--day-ink': themes[0].ink, '--day-accent': themes[0].acc });
    gsap.set(dots[0], { width: 44, opacity: 1 });

    /* the sun (then moon) crosses an arc above the heading */
    var TOTAL = 3.6, pos = { t: 0 };
    var place = function () {
      var w = pin.clientWidth, t = pos.t;
      gsap.set(orb, { x: (0.06 + 0.88 * t) * w - 32, y: 24 + (1 - 4 * t * (1 - t)) * 70 });
    };
    place();

    var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.to(pos, { t: 1, duration: TOTAL, ease: 'none', onUpdate: place }, 0);
    for (var i = 1; i < steps.length; i++) {
      var at = i - 0.35, prev = steps[i - 1], cur = steps[i], th = themes[i];
      tl.to(copy(prev), { y: -30, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.in' }, at)
        .to(media(prev), { clipPath: 'inset(0% 0% 100% 0% round 24px)', duration: 0.6 }, at)
        .set(prev, { autoAlpha: 0 }, at + 0.6)
        .set(cur, { autoAlpha: 1 }, at + 0.05)
        .to(media(cur), { clipPath: CLIP_IN, duration: 0.7 }, at + 0.1)
        .from(img(cur), { scale: 1.2, duration: 0.9 }, at + 0.1)
        .to(copy(cur), { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, at + 0.3)
        .to(pin, { '--day-bg': th.bg, '--day-ink': th.ink, '--day-accent': th.acc, duration: 0.7 }, at)
        .to(orb, { backgroundColor: th.orb, duration: 0.7 }, at)
        .to(dots[i - 1], { width: 10, opacity: 0.4, duration: 0.4 }, at)
        .to(dots[i], { width: 44, opacity: 1, duration: 0.4 }, at + 0.1);
    }
    tl.to({}, { duration: 0.01 }, TOTAL);

    ScrollTrigger.create({
      animation: tl, trigger: pin, pin: true, scrub: 0.7,
      start: 'top top', end: function () { return '+=' + window.innerHeight * 3.2; },
      invalidateOnRefresh: true, anticipatePin: 1
    });

    return function () { pin.classList.remove('is-pinned'); };
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
