(() => {
  'use strict';
  const gallery = document.querySelector('.bz-gallery');
  if (gallery) {
    const frame = gallery.querySelector('.bz-frame');
    const slides = [...frame.children];
    const play = gallery.querySelector('[data-play]');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, paused = motion.matches, hover = false, visible = true, timer, start;
    function schedule() {
      clearTimeout(timer);
      play.textContent = paused ? '▶︎' : 'Ⅱ';
      play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      if (!paused && visible && !hover && !document.hidden)
        timer = setTimeout(() => show(index + 1), 6000);
    }
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.inert = i !== index;
        slide.setAttribute('aria-hidden', String(i !== index));
      });
      gallery.querySelector('[data-caption]').textContent = slides[index].dataset.label;
      gallery.querySelector('.bz-meter b').style.transform = 'translateX(' + index * 100 + '%)';
      schedule();
    }
    function move(step) {
      paused = true;
      gallery.querySelector('[data-caption]').setAttribute('aria-live','polite');
      show(index + step);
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
      const linkFocused = frame.contains(document.activeElement);
      move(e.key === 'ArrowRight' ? 1 : -1);
      if (linkFocused) slides[index].focus({preventScroll:true});
    });
    gallery.addEventListener('focusin', e => {
      if (e.target !== play) { paused = true; schedule(); }
    });
    frame.addEventListener('mouseenter', () => { hover = true; schedule(); });
    frame.addEventListener('mouseleave', () => { hover = false; schedule(); });
    frame.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    frame.addEventListener('touchcancel', () => { start = null; });
    frame.addEventListener('touchend', e => {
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
    gallery.classList.add('bz-ready');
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
