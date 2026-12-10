/* Sellado de Techos PR v2 — motion: GSAP 3.13 local + ScrollTrigger.
   Effects (named, from the toolkit): Parallax hero, Sticky scroll process,
   Marquee (CSS, services ticker), Text reveal (words light up on scroll),
   Magnetic button (WhatsApp CTA). One animated background only: aurora (CSS).
   Reduced motion: static end-state everywhere. */
(function () {
  'use strict';

  /* ---------- Lightbox (works without GSAP) ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var idx = 0;
  function show(i) {
    idx = (i + items.length) % items.length;
    var fig = items[idx];
    lbImg.src = fig.getAttribute('data-full');
    lbImg.alt = fig.querySelector('img').alt;
    lbCap.textContent = fig.querySelector('figcaption').textContent;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function hide() { lb.hidden = true; document.body.style.overflow = ''; }
  items.forEach(function (fig, i) {
    fig.addEventListener('click', function () { show(i); });
  });
  document.getElementById('lbClose').addEventListener('click', hide);
  document.getElementById('lbPrev').addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
  document.getElementById('lbNext').addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) hide(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') hide();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  /* ---------- GSAP motion ---------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; /* static end-state: everything already visible */

  var mm = gsap.matchMedia();

  /* Hero headline: words fade up on load (text reveal, entrance) */
  gsap.from('.hero-title .w', {
    y: 34, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.15
  });
  gsap.from('.hero-sub, .hero-ctas, .hero-note, .hero-chip', {
    y: 24, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.55
  });

  /* Desktop motion: parallax + sticky pin */
  mm.add('(min-width: 1021px)', function () {
    /* 1 — Parallax hero: photo and aurora move at different speeds */
    gsap.to('#heroImg', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero .aurora', {
      yPercent: 30, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    /* Parallax on the wide action strip */
    gsap.fromTo('#stripImg', { yPercent: -14 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    /* 2 — Sticky scroll: pin the process intro while steps scroll past.
       One pin on the page; end tied to the steps column height. */
    ScrollTrigger.create({
      trigger: '.process-wrap',
      start: 'top 110px',
      end: function () {
        var steps = document.querySelector('.process-steps');
        var pin = document.querySelector('.process-pin');
        return '+=' + Math.max(0, steps.offsetHeight - pin.offsetHeight);
      },
      pin: '.process-pin',
      pinSpacing: false
    });
    return function () { ScrollTrigger.getAll().forEach(function (st) { st.kill(); }); };
  });

  /* Mobile: gentle parallax only on the strip (no pin — capped on mobile) */
  mm.add('(max-width: 1020px)', function () {
    gsap.fromTo('#stripImg', { yPercent: -8 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* 4 — Text reveal: section words light up one by one on scroll */
  gsap.utils.toArray('.reveal-words').forEach(function (el) {
    if (el.classList.contains('hero-title') || el.classList.contains('strip-caption')) return;
    gsap.fromTo(el.querySelectorAll('.w'),
      { opacity: 0.14 },
      {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 45%', scrub: true }
      });
  });
  /* Strip caption words light up as the strip scrolls through */
  gsap.fromTo('.strip-caption .w',
    { opacity: 0.14 },
    {
      opacity: 1, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: '.strip', start: 'top 85%', end: 'center 45%', scrub: true }
    });

  /* Scroll reveals for cards / steps / gallery (transform + opacity only) */
  gsap.utils.toArray('.reveal').forEach(function (el) {
    gsap.from(el, {
      y: 36, opacity: 0, duration: 0.85, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* 5 — Magnetic button: WhatsApp CTAs translate toward the cursor, spring back */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      var strength = 0.35;
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        gsap.to(btn, { x: dx * strength, y: dy * strength, duration: 0.4, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }
})();
