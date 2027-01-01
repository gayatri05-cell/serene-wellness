/* ==========================================================
   Serene – Contact page interactions & GSAP motion
   Works alongside animations.js + modern.js
   ========================================================== */
(function () {
  'use strict';

  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. Topic Pill Selection ---------- */
  var topicPills = $$('.topic-pill');
  var topicInput = document.getElementById('contactTopic');
  var messageArea = document.getElementById('contactMessage');

  function selectTopic(topicName) {
    topicPills.forEach(function (pill) {
      pill.classList.toggle('is-active', pill.getAttribute('data-topic') === topicName);
    });
    if (topicInput) topicInput.value = topicName;
  }

  topicPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      selectTopic(pill.getAttribute('data-topic'));
    });
  });

  /* ---------- 2. Quick "Request 15-Min Clarity Call" Helper ---------- */
  var callBtn = document.getElementById('prefillCallBtn');
  var nameInput = document.getElementById('contactName');

  if (callBtn) {
    callBtn.addEventListener('click', function () {
      selectTopic('15-Min Clarity Call');
      if (messageArea && !messageArea.value.trim()) {
        messageArea.value = 'Hi Sana, I would love to schedule a quick 15-minute clarity call to learn more about an upcoming Serene retreat.';
      }
      if (nameInput) nameInput.focus();
    });
  }

  /* ---------- 3. Contact Form Validation & Confirmation ---------- */
  var form = document.getElementById('contactPageForm');
  var feedback = document.getElementById('contactFormFeedback');

  if (form && feedback) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nameInput ? nameInput.value.trim() : '';
      var email = document.getElementById('contactEmail').value.trim();
      var message = messageArea ? messageArea.value.trim() : '';
      var topic = topicInput ? topicInput.value : 'Retreat Inquiry';

      if (!name || !email || !message) {
        feedback.className = 'mt-3 serene-alert-error';
        feedback.textContent = 'Please fill in your name, email address, and message so we can write back to you.';
        return;
      }

      var safeName = name.replace(/</g, '&lt;');
      var safeEmail = email.replace(/</g, '&lt;');
      var safeTopic = topic.replace(/</g, '&lt;');

      feedback.className = 'mt-3 serene-alert-success';
      feedback.innerHTML = '<strong>Thank you, ' + safeName + '.</strong> Your note regarding <em>' + safeTopic + '</em> has been received. One of our hosts will reply to <strong>' + safeEmail + '</strong> within 24 hours.';
      form.reset();
      selectTopic('Retreat Inquiry');
    });
  }

  /* ---------- 4. GSAP Scroll & Entrance Animations ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var heroTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    heroTl
      .from('.contact-hero .retreat-eyebrow', { y: 20, opacity: 0, duration: 0.7 })
      .from('.contact-hero .about-title', { y: 35, opacity: 0, duration: 0.9 }, '-=0.4')
      .from('.contact-hero .about-text, .contact-hero .btn', { y: 25, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: 'transform,opacity' }, '-=0.5')
      .from('.contact-hero-frame', { y: 40, opacity: 0, duration: 0.95, clearProps: 'transform,opacity' }, '-=0.6');

    var playHero = function () { heroTl.play(); };
    window.addEventListener('serene:ready', playHero, { once: true });
    setTimeout(playHero, 4000);

    gsap.from('.contact-info-card', {
      y: 55,
      opacity: 0,
      duration: 0.9,
      stagger: 0.15,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.contact-channels', start: 'top 84%', once: true }
    });
  });
})();
