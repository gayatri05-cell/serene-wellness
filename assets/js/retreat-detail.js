/* Serene – retreat detail page: renders one retreat (?r=bali|kerala|goa) and animates it */
(function () {
  'use strict';
  var DATA = {
 "bali": {
  "title": "Bali Soul Escape",
  "loc": "Ubud, Bali, Indonesia",
  "dates": "Oct 14 – Oct 18, 2026",
  "duration": "5 Days / 4 Nights",
  "badge": "Indonesia • 4 Spots Left",
  "price": "₹78,000",
  "img": "assets/img/11.jpg",
  "alt": "Bali Soul Escape in Ubud, Indonesia",
  "intro": "Immerse yourself in the spiritual heart of Bali. Surrounded by emerald jungle valleys and sacred water temples, this five-day immersion blends traditional Balinese purification rituals, sunrise Vinyasa, sound healing, and unhurried afternoons by the infinity pool.",
  "highlights": [
   "Tirta Empul Water Blessing",
   "Daily Sunrise Yoga & Breathwork",
   "Traditional Balinese Massage",
   "Organic Plant-Forward Dining"
  ]
 },
 "kerala": {
  "title": "Nature & Renewal",
  "loc": "Munnar Hills, Kerala, India",
  "dates": "Nov 05 – Nov 08, 2026",
  "duration": "4 Days / 3 Nights",
  "badge": "Kerala • Filling Fast",
  "price": "₹42,500",
  "img": "assets/img/12.jpg",
  "alt": "Nature and Renewal in Munnar, Kerala",
  "intro": "Disconnect from noise and step into the rolling mist of Munnar's tea estates. Designed for deep nervous-system restoration, this hillside retreat pairs gentle Yin yoga and Ayurvedic therapies with forest bathing, journaling circles, and warm spice-infused evenings.",
  "highlights": [
   "Guided Forest Bathing & Tea Walk",
   "Authentic Ayurvedic Abhyanga",
   "Evening Tibetan Bowl Sound Bath",
   "Fireside Sisterhood Storytelling"
  ]
 },
 "goa": {
  "title": "Ocean Wellness Escape",
  "loc": "Agonda & Palolem, South Goa, India",
  "dates": "Dec 10 – Dec 14, 2026",
  "duration": "5 Days / 4 Nights",
  "badge": "Goa • New Dates",
  "price": "₹49,000",
  "img": "assets/img/14.jpg",
  "alt": "Ocean Wellness Escape in South Goa, India",
  "intro": "Let the rhythm of the Arabian Sea set your pace. Tucked away on the quiet southern coast of Goa, this retreat invites you to practice oceanfront yoga at dawn, explore coastal kayaking, gather for sunset cacao ceremonies, and rediscover playful joy.",
  "highlights": [
   "Beachfront Morning Flow & Nidra",
   "Heart-Opening Cacao Ceremony",
   "Backwater Kayaking & Sunset Boat",
   "Coastal Farm-to-Table Feasts"
  ]
 }
};
  var DAYS = {
    bali: [['Arrival and welcome circle', 'Airport pickup to your jungle sanctuary, a herbal welcome drink and an opening circle to set intentions.'],
           ['Sunrise yoga and water blessing', 'Begin with breathwork, then visit Tirta Empul for a traditional water purification ceremony.'],
           ['A slow day in the rice terraces', 'Walk the terraces, cook with local chefs and end the day with sound healing.'],
           ['Massage, stillness and sisterhood', 'A traditional Balinese massage, free time to rest and a candlelit circle in the evening.'],
           ['Closing ceremony and goodbyes', 'One last sunrise practice, a closing ritual and transfers to the airport.']],
    kerala: [['Arrival in the hills', 'Transfer up to Munnar, tea on the veranda and an evening of gentle stretching.'],
             ['Tea-estate walk and yoga', 'Morning yoga as the mist rolls in, then a guided walk through the plantations.'],
             ['Ayurveda and sound healing', 'Herbal rituals, a simple Ayurvedic meal and a sound bath at night.'],
             ['Closing circle', 'Share what you are taking home, then transfers back.']],
    goa: [['Arrival by the sea', 'Settle in near Agonda, a welcome drink and a sunset walk along the beach.'],
          ['Sunrise on the sand', 'Barefoot yoga at dawn and a slow breakfast overlooking the water.'],
          ['A day around Palolem', 'Kayak or wander the quiet beaches, with plenty of time to rest.'],
          ['Sunset sound ceremony', 'A beachside sound bath followed by a sisterhood circle under the stars.'],
          ['Closing and goodbyes', 'A final practice, a closing ritual and transfers to the airport.']]
  };

  var key = new URLSearchParams(location.search).get('r');
  if (!DATA[key]) key = 'bali';
  var r = DATA[key];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var spots = (r.badge.split('•')[1] || r.badge).trim();

  document.title = r.title + ' – Serene';
  $('dCrumb').textContent = r.title;
  $('dLoc').textContent = r.loc;
  $('dTitle').textContent = r.title;
  $('dTag').textContent = (r.intro.match(/^.*?[.!?](?=\s|$)/) || [r.intro])[0];
  $('dImg').src = r.img; $('dImg').alt = r.alt;
  $('dBadge').textContent = r.badge;
  $('fDates').textContent = r.dates; $('fDur').textContent = r.duration; $('fPrice').textContent = r.price;
  $('dIntro').textContent = r.intro;
  $('dHighlights').innerHTML = r.highlights.map(function (h) { return '<li><i class="ti ti-check"></i>' + esc(h) + '</li>'; }).join('');
  DAYS[key].forEach(function (d, i) {
    var li = document.createElement('li');
    li.innerHTML = '<span class="tl-day">Day ' + (i + 1) + '</span><h3>' + esc(d[0]) + '</h3><p>' + esc(d[1]) + '</p>';
    $('dDays').appendChild(li);
  });
  $('bPrice').textContent = r.price; $('bDates').textContent = r.dates; $('bDur').textContent = r.duration; $('bSpots').textContent = spots;
  $('bReserve').href = 'retreat.html?retreat=' + encodeURIComponent(r.title) + '#reserve-section';
  $('dOthers').innerHTML = Object.keys(DATA).filter(function (k) { return k !== key; }).map(function (k) {
    var o = DATA[k];
    return '<div class="col-md-5"><a href="retreat-detail.html?r=' + k + '" class="dest"><span class="dest-frame"><img src="' + o.img + '" alt="' + esc(o.alt) + '"></span>' +
           '<span class="dest-name">' + esc(o.title) + '</span><span class="dest-meta">' + esc(o.loc) + ', ' + esc(o.duration) + '</span></a></div>';
  }).join('');

  /* ---------------- motion ---------------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var once = function (trigger, start) { return { trigger: trigger, start: start || 'top 88%', once: true }; };

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var t = $('dTitle'), txt = t.textContent;
    t.setAttribute('aria-label', txt); t.textContent = '';
    var words = txt.split(/\s+/).map(function (w, i, all) {
      var o = document.createElement('span'), n = document.createElement('span');
      o.className = 'split-word'; o.setAttribute('aria-hidden', 'true'); n.textContent = w;
      o.appendChild(n); t.appendChild(o);
      if (i < all.length - 1) t.appendChild(document.createTextNode(' '));
      return n;
    });

    var hero = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    hero
      .from('.detail-crumbs, .detail-hero .retreat-eyebrow', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 })
      .from(words, { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.08 }, 0.1)
      .from('.detail-hero .about-text, .detail-hero .btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, clearProps: 'transform,opacity' }, 0.6)
      .fromTo('.detail-hero-frame .img-mask', { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' }, 0.2)
      .from('.detail-hero .location-badge', { scale: 0, opacity: 0, duration: 0.7, ease: 'back.out(2)', transformOrigin: 'left top' }, 1.2);
    var play = function () { hero.play(); };
    window.addEventListener('serene:ready', play, { once: true });
    setTimeout(play, 4000);

    gsap.from('.fact', { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('.facts') });
    gsap.from('#dHighlights li', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('#dHighlights') });

    gsap.fromTo('.timeline-fill', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true }
    });
    gsap.utils.toArray('.timeline li').forEach(function (li) {
      gsap.from(li, { x: 40, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once(li, 'top 86%') });
    });
    gsap.from('.detail-checks.one li', { y: 20, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('.detail-checks.one') });
    gsap.from('.booking-card', { x: 60, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('.booking-card') });
    gsap.from('.detail-others .dest', { y: 70, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once('#dOthers', 'top 82%') });
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
