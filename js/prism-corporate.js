(() => {
  'use strict';
  const section = document.getElementById('corporate-planning');
  if (section) {
    const options = section.querySelector('.pc-options');
    const buttons = options.querySelectorAll('button');
    function select(active) {
      for (const button of buttons) {
        const selected = button === active;
        button.setAttribute('aria-pressed', String(selected));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
      }
    }
    for (const button of buttons) button.addEventListener('click', () => select(button));
    select(buttons[0]);
    options.hidden = false;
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
