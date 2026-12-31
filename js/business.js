(() => {
  'use strict';
  const gallery = document.querySelector('.bz-stage');
  if (gallery) {
    const frame = gallery.querySelector('.bz-images');
    const copy = gallery.querySelectorAll('.bz-stack');
    const slides = [...frame.children];
    const play = gallery.querySelector('[data-play]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, paused = motion.matches, hover = false, visible = true, timer, start;
    function schedule() {
      clearTimeout(timer);
      play.classList.toggle('is-paused', paused);
      play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      if (!paused && visible && !hover && !document.hidden)
        timer = setTimeout(() => show(target + 1), 6000);
    }
    let request = 0, target = 0;
    function load(i) {
      const image = slides[i];
      if (!image.src) image.src = image.dataset.src;
      return image;
    }
    async function show(next) {
      clearTimeout(timer);
      const token = ++request;
      target = (next + slides.length) % slides.length;
      const image = load(target);
      if (target !== index) {
        try {
          await image.decode();
        } catch {
          // Keep the current image and copy together if the next file fails.
          if (token === request) schedule();
          return;
        }
      }
      if (token !== request) return;
      index = target;
      for (const group of [frame, ...copy]) {
        Array.from(group.children).forEach((item, i) =>
          item.setAttribute('aria-hidden', String(i !== index)));
      }
      const caption = gallery.querySelector('[data-caption]');
      caption.textContent = String(index + 1).padStart(2, '0') + ' / ' + slides.length;
      const meter = gallery.querySelector('.bz-meter b');
      meter.style.width = 100 / slides.length + '%';
      meter.style.transform = 'translateX(' + index * 100 + '%)';
      load((index + 1) % slides.length);
      schedule();
    }
    function move(step) {
      paused = true;
      gallery.querySelector('[data-caption]').setAttribute('aria-live','polite');
      show(target + step);
    }
    gallery.querySelectorAll('[data-move]').forEach(btn =>
      btn.addEventListener('click', () => move(Number(btn.dataset.move))));
    play.addEventListener('click', () => {
      paused = !paused;
      gallery.querySelector('[data-caption]').setAttribute('aria-live','off');
      schedule();
    });
    gallery.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
    });
    gallery.addEventListener('focusin', e => {
      if (e.target !== play) { paused = true; schedule(); }
    });
    gallery.querySelector('.bz-controls').addEventListener('mouseenter', () => { hover = true; schedule(); });
    gallery.querySelector('.bz-controls').addEventListener('mouseleave', () => { hover = false; schedule(); });
    gallery.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    gallery.addEventListener('touchcancel', () => { start = null; });
    gallery.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      if (e.cancelable) e.preventDefault();
      move(dx < 0 ? 1 : -1);
    }, {passive:false});
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener?.('change', () => { if (motion.matches) { paused = true; schedule(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(gallery);
    gallery.querySelector('.bz-controls').hidden = false;
    show(0);
  }

  const form = document.querySelector('.bz-form');
  const tabs = document.querySelector('.bz-tabs');
  const buttons = [...tabs.querySelectorAll('button')];
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => select(i)));
  select(0);
  tabs.hidden = false;
  document.querySelectorAll('[data-choice]').forEach(link => {
    link.addEventListener('click', () => { form.elements.format.selectedIndex = Number(link.dataset.choice); });
  });
  const {start,finish} = form.elements;
  const today = new Date();
  start.min = finish.min = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  start.addEventListener('input', () => { finish.min = start.value || start.min; });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const service = form.dataset.service;
    const lines = [service === 'mice' ? 'Event brief' : 'Corporate travel brief'];
    for (const [key,label] of [['format','Type'],['size','Group size'],['origin','From'],['place','Location'],['start','Start'],['finish','End']]) {
      if (data.get(key)) lines.push(label + ': ' + data.get(key));
    }
    const needs = data.getAll('needs');
    if (needs.length) lines.push('Please include: ' + needs.join(', '));
    const message = lines.join('\n');
    try {
      // One same-tab handoff. Keep the free-text details out of the URL.
      sessionStorage.setItem('prism:brief',JSON.stringify({
        service, message, at:Date.now(), origin:data.get('origin'), place:data.get('place'),
        start:data.get('start'), finish:data.get('finish'), size:Number(data.get('size'))
      }));
      location.assign('contact.html?corporate=' + service + '&brief=1#enquiry-form');
    } catch {
      const notice = form.querySelector('[role=status]');
      notice.hidden = false;
      notice.querySelector('textarea').value = message;
      notice.querySelector('textarea').select();
    }
  });
  form.hidden = false;
})();
