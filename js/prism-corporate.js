(() => {
  'use strict';
  const card = document.getElementById('corporate');
  const back = document.getElementById('service-detail-corporate');
  if (card && back) {
    const track = back.querySelector('.pc-slides');
    const nav = back.querySelector('.pc-nav');
    const toggle = card.querySelector('.prism-flip__toggle');
    const discuss = card.querySelector('.prism-flip__actions a');
    const original = discuss.getAttribute('href');
    const slides = Array.from(track.children);
    let current = 0;

    function show(index) {
      current = (index + slides.length) % slides.length;
      if (track.contains(document.activeElement)) nav.querySelector('button').focus();
      slides.forEach((slide, i) => { slide.inert = i !== current; });
      const active = slides[current];
      nav.querySelector('[role="status"]').textContent =
        active.dataset.title + ' · ' + (current + 1) + ' / ' + slides.length;
      discuss.href = active.getAttribute('href') || original;
    }

    nav.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => show(current + Number(button.dataset.step)));
    });
    card.addEventListener('keydown', event => {
      if (back.inert || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });

    let start;
    track.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    track.addEventListener('touchcancel', () => { start = null; });
    track.addEventListener('touchend', event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      if (event.cancelable) event.preventDefault();
      show(current + (dx < 0 ? 1 : -1));
    }, { passive: false });

    // The existing flip script owns both the toggle and Escape key.
    new MutationObserver(() => {
      if (toggle.getAttribute('aria-expanded') === 'true') show(0);
      else discuss.setAttribute('href', original);
    }).observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
    show(0);
    discuss.setAttribute('href', original);
    back.classList.add('pc-ready');
    nav.hidden = false;
    return;
  }

  const params = new URLSearchParams(location.search);
  const interest = document.getElementById('p-interest');
  const message = document.getElementById('p-message');
  if (!interest || !message || params.has('package')) return;
  const choice = new Map([
    ['business', ['Corporate travel', 'a business trip']],
    ['retreats', ['MICE / events', 'a corporate retreat']],
    ['offsites', ['MICE / events', 'a team offsite']]
  ]).get(params.get('corporate'));
  if (!choice || interest.value || message.value.trim()) return;
  interest.value = choice[0];
  message.value = 'I would like help planning ' + choice[1] + '. ';
})();
