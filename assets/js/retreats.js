/* ==========================================================
   Serene – Retreats page motion, filtering, and inquiry UX
   Works alongside animations.js + modern.js
   ========================================================== */
(function () {
  'use strict';

  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. Destination Filter Pills ---------- */
  var filterBtns = $$('.filter-pill');
  var retreatCards = $$('.retreat-detail-card');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-filter');

      filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');

      retreatCards.forEach(function (card) {
        var match = target === 'all' || card.getAttribute('data-category') === target;
        if (match) {
          card.style.display = '';
          if (window.gsap) {
            gsap.fromTo(card, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
          }
        } else {
          card.style.display = 'none';
        }
      });

      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* ---------- 2. Pre-fill Retreat Select on "Reserve Your Spot" ---------- */
  var retreatSelect = document.getElementById('retreatSelect');
  var reserveSection = document.getElementById('reserve-section');

  /* arrive from a detail page with the retreat already chosen: retreat.html?retreat=Bali Soul Escape */
  var wanted = new URLSearchParams(location.search).get('retreat');
  if (wanted && retreatSelect) {
    Array.prototype.some.call(retreatSelect.options, function (o) {
      if (o.value.toLowerCase().indexOf(wanted.toLowerCase()) === 0) { retreatSelect.value = o.value; return true; }
    });
  }

  $$('.reserve-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var chosen = btn.getAttribute('data-retreat');
      if (retreatSelect && chosen) {
        retreatSelect.value = chosen;
      }
      if (reserveSection) {
        reserveSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- 3. Inquiry Form Submission Handling ---------- */
  var form = document.getElementById('retreatInquiryForm');
  var feedback = document.getElementById('formFeedback');

  if (form && feedback) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('guestName').value.trim();
      var email = document.getElementById('guestEmail').value.trim();
      var retreat = retreatSelect ? retreatSelect.value : '';

      if (!name || !email || !retreat) {
        feedback.className = 'mt-3 serene-alert-error';
        feedback.textContent = 'Please share your name, email address, and preferred retreat so we can send your brochure.';
        return;
      }

      feedback.className = 'mt-3 serene-alert-success';
      feedback.innerHTML = '<strong>Thank you, ' + name.replace(/</g, '&lt;') + '!</strong> We have received your inquiry for <em>' + retreat.replace(/</g, '&lt;') + '</em> and will send the full itinerary to <strong>' + email.replace(/</g, '&lt;') + '</strong> shortly.';
      form.reset();
    });
  }

  /* ---------- 4. GSAP Scroll & Entrance Animations ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var heroTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    heroTl
      .from('.retreat-hero .retreat-eyebrow', { y: 20, opacity: 0, duration: 0.7 })
      .from('.retreat-hero .about-title', { y: 35, opacity: 0, duration: 0.9 }, '-=0.4')
      .from('.retreat-hero .about-text, .retreat-hero .btn', { y: 25, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: 'transform,opacity' }, '-=0.5')
      .from('.retreat-hero-gallery > div', { y: 50, opacity: 0, duration: 0.9, stagger: 0.15, clearProps: 'transform,opacity' }, '-=0.4');

    var playHero = function () { heroTl.play(); };
    window.addEventListener('serene:ready', playHero, { once: true });
    setTimeout(playHero, 4000);

    retreatCards.forEach(function (card) {
      gsap.from(card, {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card, start: 'top 85%', once: true }
      });
    });

    gsap.from('.inclusion-box', {
      y: 50,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.inclusion-grid', start: 'top 84%', once: true }
    });
  });
})();
