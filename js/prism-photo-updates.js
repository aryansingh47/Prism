/* Prism homepage carousel: 12 local photographs, 3000ms interval. */
(() => {
  'use strict';
  function initialise() {
    const slider = document.querySelector('[data-prism-slider]');
    const controls = document.querySelector('[data-prism-slider-controls]');
    if (!slider || !controls) return;
    const slides = [...slider.querySelectorAll('[data-prism-slide]')];
    const dots = [...controls.querySelectorAll('[data-slide-to]')];
    const number = controls.querySelector('[data-slide-number]');
    const pause = controls.querySelector('[data-slide-pause]');
    if (slides.length < 2 || dots.length !== slides.length || !pause) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0, timer = null, paused = motion.matches;
    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === active));
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === active);
        dot.setAttribute('aria-pressed', String(i === active));
      });
      if (number) number.textContent = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
    function stop() { if (timer !== null) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (!paused && !document.hidden) timer = setInterval(() => show(active + 1), 3000);
    }
    function updatePause() {
      pause.textContent = paused ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }
    function navigate(index) { show(index); start(); }
    controls.querySelector('[data-slide-prev]')?.addEventListener('click', () => navigate(active - 1));
    controls.querySelector('[data-slide-next]')?.addEventListener('click', () => navigate(active + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => navigate(i)));
    pause.addEventListener('click', () => { paused = !paused; updatePause(); start(); });
    document.addEventListener('visibilitychange', start);
    const preferenceChanged = () => { paused = motion.matches; updatePause(); start(); };
    if (motion.addEventListener) motion.addEventListener('change', preferenceChanged);
    else if (motion.addListener) motion.addListener(preferenceChanged);
    show(0); updatePause(); start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();
})();
