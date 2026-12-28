(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const form = document.getElementById('prism-travel-form');
  if (!form || params.has('package')) return;
  const service = params.get('corporate');
  const choice = new Map([
    ['business', ['Corporate travel', 'a business trip']],
    ['retreats', ['MICE / events', 'a corporate retreat']],
    ['offsites', ['MICE / events', 'a team offsite']],
    ['mice', ['MICE / events', 'a corporate event']]
  ]).get(service);
  if (!choice) return;
  const fields = form.elements;
  if (fields.interest.value || fields.message.value.trim()) return;
  fields.interest.value = choice[0];
  fields.message.value = 'I would like help planning ' + choice[1] + '. ';
  if (!params.has('brief')) return;
  let brief;
  try {
    brief = JSON.parse(sessionStorage.getItem('prism:brief'));
    sessionStorage.removeItem('prism:brief');
  } catch { return; }
  if (!brief || brief.service !== service || Date.now() - brief.at > 600000) return;
  fields.message.value = brief.message + '\n';
  for (const [key, value] of Object.entries({
    departure_city:brief.origin, destination:brief.place,
    start_date:brief.start, end_date:brief.finish
  })) {
    if (value && !fields[key].value) fields[key].value = value;
  }
  const count = fields.adults;
  if (brief.size > 0 && brief.size <= Number(count.max)) count.value = brief.size;
  const note = document.createElement('p');
  note.className = 'pkg-enquiry-context';
  note.setAttribute('role','status');
  note.textContent = 'Your brief is in “Tell us more”. Please check the dates and traveller numbers before sending.';
  if (brief.size > Number(count.max)) {
    note.textContent = 'Your full group of ' + brief.size + ' is in “Tell us more”. The traveller fields below cover the organising party only. Please confirm their numbers.';
    count.value = '';
    count.placeholder = 'Organisers only';
    form.querySelector('label[for="p-adults"]').prepend('Organising party · ');
    form.querySelector('label[for="p-children"]').prepend('Organising party · ');
    const reminder = document.createElement('p');
    reminder.textContent = 'Full group: ' + brief.size + '. Enter only the number of organisers travelling below.';
    count.closest('.prism-field').prepend(reminder);
  }
  form.before(note);
})();
