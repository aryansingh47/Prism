/* Prism Services: click-only flip cards; no external dependencies. */
(() => {
  'use strict';
  document.querySelectorAll('.service-card.prism-flip').forEach(card => {
    const front = card.querySelector('.prism-flip__front');
    const back = card.querySelector('.prism-flip__back');
    const toggle = card.querySelector('.prism-flip__toggle');
    if (!front || !back || !toggle || card.classList.contains('is-flip-ready')) return;
    let flipped = false;
    const setFlipped = next => {
      flipped = next;
      card.classList.toggle('is-flipped', flipped);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
      front.toggleAttribute('inert', flipped);
      back.toggleAttribute('inert', !flipped);
      toggle.setAttribute('aria-expanded', String(flipped));
      toggle.textContent = flipped ? '← Back to overview' : 'Explore more →';
    };
    setFlipped(false);
    card.classList.add('is-flip-ready');
    toggle.hidden = false;
    toggle.addEventListener('click', () => setFlipped(!flipped));
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && flipped) {
        event.preventDefault();
        setFlipped(false);
        toggle.focus();
      }
    });
  });
})();
