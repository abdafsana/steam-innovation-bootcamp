(function () {
  let me = null;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = (d) => (d ? new Date(d).toLocaleString('az-AZ') : '—');

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(me ? { 'X-CSRF-Token': me.csrf } : {}), ...(opts.headers || {}) },
    });
    if (res.status === 401) { showLogin(); throw new Error('signed out'); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error');
    return data;
  }

  function showLogin() { me = null; $('#app').hidden = true; $('#login').hidden = false; }

  function showApp(user) {
    me = user;
    $('#login').hidden = true; $('#app').hidden = false;
    $('#who').textContent = `${user.username} · ${user.role}`;
    document.querySelectorAll('[data-owner]').forEach((el) => { el.hidden = user.role !== 'owner'; });
    open('regs');
  }

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    $('#login-err').textContent = '';
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ username: f.username.value, password: f.password.value, code: f.code.value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Xəta');
      f.reset();
      showApp(data);
    } catch (err) {
      $('#login-err').textContent = err.message;
      f.code.value = '';
    }
  });

  $('#logout').addEventListener('click', async () => { await api('/api/admin/logout', { method: 'POST' }).catch(() => {}); showLogin(); });

  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => open(b.dataset.tab)));

  async function open(tab) {
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const view = $('#view');
    view.textContent = 'Yüklənir…';
    try {
      if (tab === 'regs') view.innerHTML = regsTable(await api('/api/admin/registrations'));
      if (tab === 'msgs') view.innerHTML = msgsTable(await api('/api/admin/messages'));
      if (tab === 'audit') view.innerHTML = auditTable(await api('/api/admin/audit'));
      if (tab === 'check') { view.innerHTML = checkForm(); $('#ticket-code').focus(); }
    } catch (err) { view.textContent = err.message; }
  }

  function regsTable(rows) {
    if (!rows.length) return '<p>Hələ qeydiyyat yoxdur.</p>';
    const owner = me.role === 'owner';
    return `<table><tr><th>Tarix</th><th>Növ</th><th>Status</th><th>Məbləğ</th><th>Üzvlər</th>${owner ? '<th></th>' : ''}</tr>
      ${rows.map((r) => `<tr>
        <td>${when(r.created_at)}<div class="small">Ödəniş: ${when(r.paid_at)}</div></td>
        <td>${r.kind === 'team' ? 'Komanda: <b>' + esc(r.team_name) + '</b>' : 'Fərdi'}</td>
        <td><span class="badge ${esc(r.status)}">${esc(r.status)}</span></td>
        <td>${r.amount_azn} AZN</td>
        <td><ol class="members">${r.members.map((m) => `<li>${m.ticket_no ? `<b style="color:#1565d8">№${String(m.ticket_no).padStart(3, '0')}</b>${m.ticket_code ? ` <code>${esc(m.ticket_code)}</code>` : ''} ` : ''}<b>${esc(m.full_name)}</b> · ${esc(m.fin)} · ${esc(m.email)}
          <div class="small">${esc(m.school)} · ${m.grade}-ci sinif${owner ? ` · <a class="link" target="_blank" rel="noopener" href="/api/admin/file/${m.id}">Sənəd</a> · <a class="link" href="/api/admin/file/${m.id}?download=1">Yüklə</a>` : ''}</div></li>`).join('')}</ol></td>
        ${owner ? `<td>${r.status !== 'cancelled' ? `<button class="link" data-cancel="${r.id}">Ləğv et</button>` : ''}</td>` : ''}
      </tr>`).join('')}</table>`;
  }

  // door check: type the code printed on the ticket (e.g. K7MQ-2XPA)
  function checkForm() {
    return `<form id="check-form" class="card" style="max-width:520px">
      <label>Biletdəki kod<input id="ticket-code" placeholder="XXXX-XXXX" maxlength="9" autocomplete="off" style="text-transform:uppercase;font-size:22px;letter-spacing:3px"></label>
      <button type="submit">Yoxla</button><div id="check-result"></div></form>`;
  }

  function checkResult(r) {
    const no = r.ticket_no ? '№' + String(r.ticket_no).padStart(3, '0') : '';
    if (r.result === 'valid') return `<div class="check ok"><b>✓ ETİBARLIDIR · GİRİŞ OLAR</b><div>${esc(r.name)} · ${no}${r.team ? ' · ' + esc(r.team) : ''}</div></div>`;
    if (r.result === 'cancelled') return `<div class="check bad"><b>✗ LƏĞV EDİLİB · GİRİŞ OLMAZ</b><div>${esc(r.name)} · ${no}</div><div class="small">${esc(r.reason)}</div></div>`;
    return '<div class="check bad"><b>✗ BELƏ BİLET YOXDUR</b><div class="small">Kodu yenidən yoxlayın.</div></div>';
  }

  $('#view').addEventListener('submit', async (e) => {
    if (e.target.id !== 'check-form') return;
    e.preventDefault();
    const code = $('#ticket-code').value.trim();
    if (!code) return;
    try { $('#check-result').innerHTML = checkResult(await api('/api/admin/ticket/' + encodeURIComponent(code))); }
    catch (err) { $('#check-result').textContent = err.message; }
    $('#ticket-code').select();
  });

  function msgsTable(rows) {
    if (!rows.length) return '<p>Hələ mesaj yoxdur.</p>';
    return `<table><tr><th>Tarix</th><th>Ad</th><th>Mövzu</th><th>Mesaj</th></tr>
      ${rows.map((m) => `<tr><td>${when(m.created_at)}</td><td>${esc(m.name)}<div class="small">${esc(m.email)}</div></td><td>${esc(m.topic)}</td><td>${esc(m.message)}</td></tr>`).join('')}</table>`;
  }

  function auditTable(rows) {
    return `<table><tr><th>Tarix</th><th>Admin</th><th>Əməliyyat</th><th>Detal</th><th>IP</th></tr>
      ${rows.map((l) => `<tr><td>${when(l.created_at)}</td><td>${esc(l.username || '—')}</td><td>${esc(l.action)}</td><td>${esc(l.detail || '')}</td><td>${esc(l.ip)}</td></tr>`).join('')}</table>`;
  }

  $('#view').addEventListener('click', async (e) => {
    const id = e.target.dataset?.cancel;
    if (!id || !confirm('Bu qeydiyyat ləğv edilsin?')) return;
    try { await api(`/api/admin/registrations/${id}/cancel`, { method: 'POST' }); open('regs'); } catch (err) { alert(err.message); }
  });

  fetch('/api/admin/login-options').then((r) => r.json()).then((o) => {
    if (o.code) return;
    $('#code-field').hidden = true;
    $('#login-form').code.required = false;
  }).catch(() => {});
  api('/api/admin/me').then(showApp).catch(() => showLogin());
})();
