// Contact form: checks every field, then opens the visitor's mail app with the message filled in.
// There is no server yet, so the message is sent by email (mailto) to the address below.
(function () {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const TO = 'bootcamp@edu.az';
  const status = form.querySelector('[data-cf-status]');
  const counter = form.querySelector('[data-cf-count]');
  const topic = form.elements.topic;
  const message = form.elements.message;
  const chips = [...form.querySelectorAll('[data-cf-chips] button')];

  function check(field) {
    const ok = field.checkValidity() && field.value.trim().length >= (field.minLength > 0 ? field.minLength : 1);
    field.closest('.cf-field').classList.toggle('has-error', !ok);
    return ok;
  }

  // quick topic chips pick the topic in the dropdown
  function syncChips() {
    chips.forEach(c => c.classList.toggle('is-on', c.textContent === topic.value));
  }

  chips.forEach(chip => chip.addEventListener('click', () => {
    topic.value = chip.textContent;
    check(topic);
    syncChips();
  }));

  topic.addEventListener('change', syncChips);

  message.addEventListener('input', () => {
    counter.textContent = message.value.length + ' / ' + message.maxLength;
  });

  // once a field showed an error, re-check it while the person types
  [...form.elements].forEach(el => {
    if (!el.name) return;
    el.addEventListener('input', () => { if (el.closest('.has-error')) check(el); });
    el.addEventListener('blur', () => { if (el.value) check(el); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = ['name', 'email', 'topic', 'message'].map(n => form.elements[n]);
    const bad = fields.filter(f => !check(f));

    if (bad.length) {
      status.className = 'cf-status';
      status.textContent = ''; // each red field already shows its own message
      bad[0].focus();
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = '[' + topic.value + '] ' + name;
    const body = message.value.trim() + '\n\n—\n' + name + '\n' + email;

    window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    status.className = 'cf-status is-ok';
    status.textContent = 'E-poçt proqramın açıldı — mesajı oradan göndər. Təşəkkür edirik!';
    form.reset();
    syncChips();
    counter.textContent = '0 / ' + message.maxLength;
  });
})();
