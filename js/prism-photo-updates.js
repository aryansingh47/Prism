/* Prism homepage carousel: 12 local photographs, 5000ms interval; no manual slide navigation. */
(() => {
  'use strict';
  function initialise() {
    const slider = document.querySelector('[data-prism-slider]');
    const controls = document.querySelector('[data-prism-slider-controls]');
    if (!slider || !controls) return;
    const slides = [...slider.querySelectorAll('[data-prism-slide]')];
    const number = controls.querySelector('[data-slide-number]');
    const pause = controls.querySelector('[data-slide-pause]');
    if (slides.length < 2 || !pause) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0, timer = null, paused = motion.matches;
    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === active));
      if (number) number.textContent = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
    function stop() { if (timer !== null) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (!paused && !document.hidden) timer = setInterval(() => show(active + 1), 5000);
    }
    function updatePause() {
      pause.textContent = paused ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    }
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
