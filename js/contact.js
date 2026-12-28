// Contact form: checks every field, then sends the message to the backend (/api/contact).
(function () {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const API = (window.STEAM_API_BASE || '').replace(/\/$/, '');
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

    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    status.className = 'cf-status';
    status.textContent = 'Göndərilir…';

    fetch(API + '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        topic: topic.value,
        message: message.value.trim(),
        website: form.elements.website ? form.elements.website.value : '',
      }),
    })
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        btn.disabled = false;
        if (!ok || d.status !== 'ok') {
          status.className = 'cf-status is-bad';
          status.textContent = d.status === 'rate_limited'
            ? 'Çox sayda cəhd edildi. 10 dəqiqə sonra yenidən yoxlayın.'
            : 'Mesaj göndərilmədi. Xanaları yoxlayıb yenidən cəhd edin.';
          return;
        }
        status.className = 'cf-status is-ok';
        status.textContent = 'Mesajın göndərildi. Tezliklə cavab verəcəyik. Təşəkkür edirik!';
        form.reset();
        syncChips();
        counter.textContent = '0 / ' + message.maxLength;
      })
      .catch(() => {
        btn.disabled = false;
        status.className = 'cf-status is-bad';
        status.textContent = 'Serverə qoşulmaq alınmadı. Bir az sonra yenidən cəhd edin.';
      });
  });
})();
