// Student sign-in and the personal page:
//   /login               email + the password sent in the confirmation email
//   /my                  the student's own page; the team leader also sees the whole team
//   /demo/mail/<payment> a copy of the confirmation emails, for demos while real email can't be sent
import crypto from 'node:crypto';
import express from 'express';
import { config } from './config.js';
import multer from 'multer';
import { query, tx } from './db.js';
import { validateMember, validEmail, imageType } from './validate.js';
import { saveFile, removeFile } from './storage.js';
import { sendTicketEmail, sendCancelledEmail, newTicketCode, demoInboxOn, isAccountHolder } from './ticket-mail.js';
import { ticketPng } from './ticket.js';
import { rateLimit } from 'express-rate-limit';
import { verifyPassword, DUMMY_HASH, sha256, randomToken } from './security.js';

export const studentPages = express.Router();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(3, '0');
const UUID_RE = /^[0-9a-f-]{36}$/i;

// these pages hold personal data: never cached, never indexed, the link is never passed on
function privateHeaders(res) {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Referrer-Policy', 'same-origin'); // never sent to other sites; same-origin keeps the form's Origin header
}

const shell = (title, body) => `<!doctype html><html lang="az"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0a2459;font-family:system-ui,Segoe UI,Arial,sans-serif;color:#1c2540;padding:28px 14px}
.wrap{max-width:720px;margin:0 auto}.card{background:#fff;border-radius:24px;padding:28px;margin-bottom:16px}
.top{color:#fff;margin-bottom:18px}.top a{color:#ffc83d;text-decoration:none;font-weight:700}
.tag{display:inline-block;padding:6px 12px;border-radius:99px;font-size:13px;font-weight:700}
.ok{background:#e6f6ea;color:#1f7a3a}.warn{background:#fff6dc;color:#8a6100}
h1{color:#0a2459;margin:14px 0 4px;font-size:26px}h2{color:#0a2459;font-size:15px;letter-spacing:2px;margin:0 0 12px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:16px}
.box{background:#f4f7ff;border-radius:14px;padding:12px 16px;font-size:13px;color:#5a6480}.box b{display:block;font-size:16px;color:#0a2459;margin-top:2px}
img.ticket{width:100%;border-radius:14px;display:block}
.btn{display:inline-block;padding:13px 22px;border-radius:12px;background:#ffc83d;color:#0a2459;font-weight:700;text-decoration:none;margin:14px 8px 0 0}
.btn.sec{background:#eef2fa}
table{width:100%;border-collapse:collapse}td{padding:10px 4px;border-bottom:1px solid #eef1f7}td:last-child{text-align:right;font-weight:700;color:#0a2459}
.note{font-size:13px;color:#5a6480;margin-top:12px}
.mail{display:block;width:100%;text-align:left;border:1px solid #e6ebf5;background:#fff;border-radius:14px;padding:12px 16px;margin-bottom:8px;font:inherit;color:inherit;text-decoration:none}
.mail small{color:#5a6480}.frame{width:100%;height:1400px;border:0;border-radius:14px;background:#f4f7ff}
.info{background:#e7f0ff;color:#1565d8;margin-left:6px}.err{background:#fdf0ed;color:#c23a22;padding:10px 14px;border-radius:12px;font-weight:600}
label{display:block;font-size:14px;font-weight:600;color:#0a2459;margin-top:14px}input{display:block;width:100%;margin-top:6px;padding:13px 14px;border:1px solid #d5dcec;border-radius:12px;font:inherit}
form .btn{border:0;cursor:pointer;width:100%;font:inherit;font-weight:700}.out{background:transparent;border:1px solid #ffc83d;color:#ffc83d;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}
.ferr{display:block;color:#c23a22;font-size:13px;margin-top:4px}.okmsg{background:#e6f6ea;color:#1f7a3a;padding:12px 16px;border-radius:14px;font-weight:600}
.link{color:#1565d8;font-weight:600;font-size:13px;text-decoration:none}.box .link{display:inline-block;margin-top:4px}.btn.danger{background:#c23a22;color:#fff}
select{display:block;width:100%;margin-top:6px;padding:13px 14px;border:1px solid #d5dcec;border-radius:12px;font:inherit;background:#fff}
th{text-align:left;font-size:12px;color:#5a6480;padding:8px 4px;border-bottom:1px solid #e6ebf5}td{vertical-align:top}td:nth-child(2),td:nth-child(3){text-align:left;font-weight:400;color:#1c2540;font-size:14px}
</style><div class="wrap">${body}</div></html>`;

// ---------- sessions (only individuals and team leaders have an account) ----------

const COOKIE = config.cookieSecure ? '__Host-steam_student' : 'steam_student';
const SESSION_DAYS = 14;

function readCookie(req) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE) return decodeURIComponent(v.join('='));
  }
  return null;
}

// forms on these pages are only accepted from this site itself
function sameOrigin(req) {
  const o = req.get('origin');
  return !o || o === config.publicUrl;
}

async function currentStudent(req) {
  const token = readCookie(req);
  if (!token || token.length > 100) return null;
  const { rows } = await query(
    `SELECT s.id, s.registration_id, s.position, s.full_name, s.school, s.grade, s.ticket_no, s.ticket_code, s.email,
            r.kind, r.team_name, r.status
     FROM student_sessions x JOIN students s ON s.id = x.student_id JOIN registrations r ON r.id = s.registration_id
     WHERE x.token_hash = $1 AND x.expires_at > now()`, [sha256(token)]);
  const s = rows[0];
  return s && isAccountHolder(s.kind, s.position) ? s : null;
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).send(loginPage('Çox cəhd etdiniz. 15 dəqiqə sonra yenidən yoxlayın.')),
});

function loginPage(error = '', email = '') {
  return shell('Şəxsi kabinetə giriş', `
    <div class="top"><a href="/index.html">← STEAM Innovation Bootcamp ${esc(config.eventYear)}</a></div>
    <div class="card" style="max-width:440px;margin:40px auto">
      <h1>Şəxsi kabinetə giriş</h1>
      <p class="note">Qeydiyyat təsdiq məktubunda göndərilən e-poçt və şifrəni yazın.</p>
      ${error ? `<p class="err">${esc(error)}</p>` : ''}
      <form method="post" action="/login">
        <label>E-poçt<input type="email" name="email" value="${esc(email)}" required autocomplete="username" maxlength="120"></label>
        <label>Şifrə<input type="password" name="password" required autocomplete="current-password" maxlength="64"></label>
        <button class="btn" type="submit">Daxil ol</button>
      </form>
      <p class="note">Şifrəni unutmusunuz? <a href="/contact.html#elaqe">Bizə yazın</a>.</p>
    </div>`);
}

studentPages.get('/login', async (req, res) => {
  privateHeaders(res);
  if (await currentStudent(req)) return res.redirect('/my');
  res.send(loginPage());
});

studentPages.post('/login', loginLimiter, express.urlencoded({ extended: false, limit: '2kb' }), async (req, res) => {
  privateHeaders(res);
  if (!sameOrigin(req)) return res.status(403).send(loginPage('Səhv sorğu.'));
  const email = String(req.body?.email || '').trim().slice(0, 120);
  const password = String(req.body?.password || '').trim().slice(0, 64);
  // one email may belong to more than one paid student (e.g. a parent's address): try each
  const { rows } = await query(
    `SELECT s.id, s.password_hash FROM students s JOIN registrations r ON r.id = s.registration_id
     WHERE lower(s.email) = lower($1) AND r.status = 'paid' AND s.password_hash IS NOT NULL
       AND (r.kind = 'solo' OR s.position = 1) ORDER BY s.id LIMIT 5`, [email]);
  let who = null;
  for (const r of rows) if (verifyPassword(password, r.password_hash)) { who = r; break; }
  if (!rows.length) verifyPassword(password, DUMMY_HASH); // same delay for unknown emails
  if (!who) return res.status(401).send(loginPage('E-poçt və ya şifrə səhvdir.', email));

  const token = randomToken();
  await query('DELETE FROM student_sessions WHERE expires_at < now()');
  await query(`INSERT INTO student_sessions (token_hash, student_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))`,
    [sha256(token), who.id, SESSION_DAYS]);
  res.cookie(COOKIE, token, { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/', maxAge: SESSION_DAYS * 86400 * 1000 });
  res.redirect(303, '/my');
});

studentPages.post('/logout', async (req, res) => {
  if (!sameOrigin(req)) return res.status(403).end();
  const token = readCookie(req);
  if (token) await query('DELETE FROM student_sessions WHERE token_hash = $1', [sha256(token)]);
  res.clearCookie(COOKIE, { path: '/', secure: config.cookieSecure, sameSite: 'lax' });
  res.redirect(303, '/login');
});

// ---------- the personal page (team leader: team panel) ----------
const ERR = {
  'e.req': 'Bu xana mütləqdir', 'e.name': 'Soyad, ad və ata adını tam yazın', 'e.dob': 'Tarix düzgün deyil (GG.AA.İİİİ)',
  'e.age': 'Yaş 14 ilə 19 arasında olmalıdır', 'e.fin': 'FİN kod 7 simvoldan ibarət olmalıdır', 'e.email': 'E-poçt ünvanı düzgün deyil',
  'e.dupfin': 'Bu FİN kod artıq qeydiyyatdan keçib', 'e.dupmail': 'Bu e-poçt komandada artıq var', 'e.type': 'Yalnız JPG və ya PNG yükləyin',
  'e.size': 'Fayl 5 MB-dan böyük ola bilməz', 'e.same': 'Bu, elə həmin şəxsdir. Yalnız e-poçtu dəyişmək üçün yuxarıdakı formdan istifadə edin.',
};
const OK = {
  email: 'E-poçt dəyişdirildi. Bilet yeni ünvana göndərildi.',
  'email-self': 'E-poçt dəyişdirildi. Bilet və yeni şifrə yeni ünvana göndərildi. Növbəti girişdə yeni şifrədən istifadə edin.',
  replaced: 'Üzv dəyişdirildi. Yeni üzvə bilet göndərildi, köhnə bilet ləğv edildi.',
};
const COUNTRY_NAMES = [['AZ', 'Azərbaycan'], ['TR', 'Türkiyə'], ['GE', 'Gürcüstan'], ['RU', 'Rusiya'], ['UA', 'Ukrayna'], ['KZ', 'Qazaxıstan'], ['UZ', 'Özbəkistan'], ['OTHER', 'Digər']];

// the person whose details this account may change: themselves, or (team leader) anyone in their team
async function editable(s, id) {
  if (!/^\d+$/.test(String(id))) return null;
  const { rows } = await query('SELECT id, registration_id, position, full_name, email, ticket_no, ticket_code, id_file, fin FROM students WHERE id = $1', [Number(id)]);
  const t = rows[0];
  if (!t || t.registration_id !== s.registration_id || s.status !== 'paid') return null;
  if (t.id !== s.id && !(s.kind === 'team' && s.position === 1)) return null;
  return t;
}

const topBar = `<div class="top" style="display:flex;justify-content:space-between;align-items:center;gap:12px">
  <a href="/my">← Kabinetə qayıt</a>
  <form method="post" action="/logout"><button class="out" type="submit">Çıxış</button></form></div>`;

function memberPage(s, t, { error = '', fieldErrors = {}, values = {} } = {}) {
  const self = t.id === s.id;
  const fe = (k) => (fieldErrors[k] ? `<span class="ferr">${esc(ERR[fieldErrors[k]] || fieldErrors[k])}</span>` : '');
  const v = (k) => esc(values[k] || '');
  const sel = (k, val) => (values[k] === val ? ' selected' : '');
  return shell(`Dəyiş · ${t.full_name}`, `${topBar}
    <div class="card">
      <h1>${esc(t.full_name)}</h1>
      <p class="note">Bilet №${pad(t.ticket_no)}${self ? ' · bu sizsiniz' : ''}</p>
      ${error ? `<p class="err">${esc(error)}</p>` : ''}
      <h2 style="margin-top:20px">E-POÇTU DƏYİŞ</h2>
      <form method="post" action="/my/member/${t.id}/email">
        <label>Yeni e-poçt<input type="email" name="email" value="${esc(values.newEmail || t.email)}" required maxlength="160"></label>
        ${fe('newEmail')}
        <button class="btn" type="submit">Yadda saxla və bileti yeni ünvana göndər</button>
      </form>
      <p class="note">${self ? 'Bilet və yeni giriş şifrəsi yeni ünvana göndəriləcək. Köhnə şifrə işləməyəcək.' : 'Bilet yeni ünvana yenidən göndəriləcək.'}</p>
    </div>
    ${!self && t.position !== 1 ? `<div class="card">
      <h2>ÜZVÜ BAŞQA ŞƏXSLƏ ƏVƏZ ET</h2>
      <p class="note" style="margin-top:0">${esc(t.full_name)} komandadan çıxarılacaq və onun №${pad(t.ticket_no)} bileti <b>ləğv ediləcək</b> (girişdə qəbul olunmayacaq). Yeni üzvə yeni bilet göndəriləcək.</p>
      <form method="post" action="/my/member/${t.id}/replace" enctype="multipart/form-data">
        <label>Soyad, ad, ata adı<input name="name" value="${v('name')}" required maxlength="120"></label>${fe('name')}
        <label>Cins<select name="gender" required><option value="">Seçin</option><option value="F"${sel('gender', 'F')}>Qadın</option><option value="M"${sel('gender', 'M')}>Kişi</option></select></label>${fe('gender')}
        <label>Doğum tarixi<input name="dob" placeholder="GG.AA.İİİİ" value="${v('dob')}" required maxlength="10"></label>${fe('dob')}
        <label>Vətəndaşlıq<select name="cit" required><option value="">Seçin</option>${COUNTRY_NAMES.map(([c, n]) => `<option value="${c}"${sel('cit', c)}>${n}</option>`).join('')}</select></label>${fe('cit')}
        <label>FİN kod<input name="fin" value="${v('fin')}" required maxlength="7" style="text-transform:uppercase"></label>${fe('fin')}
        <label>E-poçt<input type="email" name="email" value="${v('email')}" required maxlength="160"></label>${fe('email')}
        <label>Məktəb<input name="school" value="${v('school')}" required maxlength="160"></label>${fe('school')}
        <label>Sinif<select name="grade" required><option value="">Seçin</option>${[9, 10, 11, 12].map((g) => `<option value="${g}"${sel('grade', String(g))}>${g}</option>`).join('')}</select></label>${fe('grade')}
        <label>Şəxsiyyət vəsiqəsinin şəkli (JPG/PNG, 5 MB-a qədər)<input type="file" name="file" accept="image/jpeg,image/png" required></label>${fe('file')}
        <button class="btn danger" type="submit">Üzvü əvəz et və köhnə bileti ləğv et</button>
      </form>
    </div>` : ''}`);
}

studentPages.get('/my', async (req, res) => {
  privateHeaders(res);
  const s = await currentStudent(req);
  if (!s) return res.redirect('/login');
  const leader = s.kind === 'team' && s.position === 1;
  const team = s.kind === 'team'
    ? (await query('SELECT id, position, full_name, email, school, grade, ticket_no FROM students WHERE registration_id = $1 ORDER BY position', [s.registration_id])).rows
    : [];
  const paid = s.status === 'paid';
  const ok = OK[req.query.ok];
  res.send(shell(`${leader ? 'Komanda paneli' : 'Şəxsi kabinet'} · ${s.full_name}`, `
    <div class="top" style="display:flex;justify-content:space-between;align-items:center;gap:12px">
      <a href="/index.html">← STEAM Innovation Bootcamp ${esc(config.eventYear)}</a>
      <form method="post" action="/logout"><button class="out" type="submit">Çıxış</button></form>
    </div>
    ${ok ? `<p class="okmsg">${esc(ok)}</p>` : ''}
    <div class="card">
      <span class="tag ${paid ? 'ok' : 'warn'}">${paid ? '✓ Qeydiyyat təsdiqləndi · Ödənilib' : 'Qeydiyyat aktiv deyil'}</span>
      ${leader ? '<span class="tag info">Komanda lideri</span>' : ''}
      <h1>Salam, ${esc(s.full_name)}</h1>
      <div class="grid">
        <div class="box">Bilet nömrəsi<b>№${pad(s.ticket_no)}</b></div>
        <div class="box">Növ<b>${s.kind === 'team' ? `Komanda · ${esc(s.team_name)}` : 'Fərdi'}</b></div>
        <div class="box">Tarix<b>${esc(config.eventDates)}</b></div>
        <div class="box">Məkan<b>${esc(config.eventPlace)}</b></div>
        <div class="box">E-poçt<b style="word-break:break-all">${esc(s.email)}</b>${paid ? `<a class="link" href="/my/member/${s.id}">Dəyiş</a>` : ''}</div>
      </div>
    </div>
    ${paid && s.ticket_no ? `<div class="card"><h2>GİRİŞ BİLETİNİZ</h2>
      <img class="ticket" src="/my/ticket.png" alt="Bilet №${pad(s.ticket_no)}">
      <a class="btn" href="/my/ticket.png?download=1">Bileti yüklə</a>
      <a class="btn sec" href="/rules.html">Qaydaları oxu</a>
      <p class="note">Bileti telefonunuzda saxlayın və girişdə göstərin. Girişdə biletin kodu yoxlanılır.</p></div>` : ''}
    ${leader ? `<div class="card"><h2>KOMANDA PANELİ · ${esc(s.team_name)}</h2><table>
      <tr><th>Üzv</th><th>E-poçt</th><th>Məktəb</th><th>Bilet</th></tr>
      ${team.map((m) => `<tr><td>${esc(m.full_name)}${m.id === s.id ? ' <b style="color:#1565d8">(siz)</b>' : ''}${paid ? `<br><a class="link" href="/my/member/${m.id}">${m.id === s.id ? 'E-poçtu dəyiş' : 'Dəyiş / əvəz et'}</a>` : ''}</td><td>${esc(m.email)}</td><td>${esc(m.school)}, ${esc(m.grade)}</td><td>№${pad(m.ticket_no)}</td></tr>`).join('')}
      </table><p class="note">Hər üzvə öz bileti ayrıca e-poçtla göndərilib. Üzvü əvəz etsəniz, onun bileti ləğv olunur.</p></div>` : ''}`));
});

studentPages.get('/my/member/:id', async (req, res) => {
  privateHeaders(res);
  const s = await currentStudent(req);
  if (!s) return res.redirect('/login');
  const t = await editable(s, req.params.id);
  if (!t) return res.status(404).send(shell('Tapılmadı', `${topBar}<div class="card"><h1>Tapılmadı</h1></div>`));
  res.send(memberPage(s, t));
});

// change an email: the ticket (and for the account holder, a new password) goes to the new address
studentPages.post('/my/member/:id/email', express.urlencoded({ extended: false, limit: '2kb' }), async (req, res) => {
  privateHeaders(res);
  if (!sameOrigin(req)) return res.status(403).end();
  const s = await currentStudent(req);
  if (!s) return res.redirect(303, '/login');
  const t = await editable(s, req.params.id);
  if (!t) return res.status(404).send(shell('Tapılmadı', `${topBar}<div class="card"><h1>Tapılmadı</h1></div>`));
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 160);
  if (!validEmail(email)) return res.status(400).send(memberPage(s, t, { fieldErrors: { newEmail: 'e.email' }, values: { newEmail: email } }));
  if (email === t.email.toLowerCase()) return res.redirect(303, '/my');
  const dup = await query('SELECT 1 FROM students WHERE registration_id = $1 AND id <> $2 AND lower(email) = $3', [t.registration_id, t.id, email]);
  if (dup.rows.length) return res.status(400).send(memberPage(s, t, { fieldErrors: { newEmail: 'e.dupmail' }, values: { newEmail: email } }));
  await query('UPDATE students SET email = $2 WHERE id = $1', [t.id, email]);
  await sendTicketEmail(t.id).catch((e) => console.error(`[mail] ${e.message}`));
  res.redirect(303, `/my?ok=${t.id === s.id ? 'email-self' : 'email'}`);
});

// replace a team member: the old ticket is cancelled, the new person gets a new ticket number and code
const replaceUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 12, fieldSize: 2048 } }).single('file');

studentPages.post('/my/member/:id/replace', (req, res, next) => {
  replaceUpload(req, res, (err) => { req.uploadError = err ? (err.code === 'LIMIT_FILE_SIZE' ? 'e.size' : 'e.type') : null; next(); });
}, async (req, res) => {
  privateHeaders(res);
  if (!sameOrigin(req)) return res.status(403).end();
  const s = await currentStudent(req);
  if (!s) return res.redirect(303, '/login');
  const t = await editable(s, req.params.id);
  if (!t || t.id === s.id || t.position === 1) return res.status(404).send(shell('Tapılmadı', `${topBar}<div class="card"><h1>Tapılmadı</h1></div>`));

  const body = req.body || {};
  const { out: m, e } = validateMember(body);
  const type = req.file ? imageType(req.file.buffer) : null;
  if (req.uploadError) e.file = req.uploadError;
  else if (!req.file) e.file = 'e.req';
  else if (!type) e.file = 'e.type';
  if (!e.fin && m.fin === t.fin) e.fin = 'e.same';
  if (!e.email && (await query('SELECT 1 FROM students WHERE registration_id = $1 AND id <> $2 AND lower(email) = $3', [t.registration_id, t.id, m.email])).rows.length) e.email = 'e.dupmail';
  if (!e.fin && (await query(
    `SELECT 1 FROM students s JOIN registrations r ON r.id = s.registration_id
     WHERE s.fin = $1 AND s.id <> $2 AND (r.status = 'paid' OR (r.status = 'pending' AND r.created_at > now() - make_interval(mins => $3))) LIMIT 1`,
    [m.fin, t.id, Number(config.pendingMinutes)])).rows.length) e.fin = 'e.dupfin';
  if (Object.keys(e).length) {
    return res.status(400).send(memberPage(s, t, { error: 'Zəhmət olmasa səhvləri düzəldin.', fieldErrors: e, values: body }));
  }

  const fileName = `${crypto.randomUUID()}.${type}`;
  await saveFile(fileName, req.file.buffer);
  try {
    await tx(async (q) => {
      await q.query('SELECT pg_advisory_xact_lock(424243)'); // same lock as ticket numbering at payment
      await q.query(
        `INSERT INTO cancelled_tickets (registration_id, ticket_no, ticket_code, full_name, email, reason)
         VALUES ($1, $2, $3, $4, $5, 'replaced by team leader')`, [t.registration_id, t.ticket_no, t.ticket_code, t.full_name, t.email]);
      const { rows: [{ last }] } = await q.query('SELECT COALESCE(MAX(ticket_no), 0)::int AS last FROM students');
      const { rows: [{ maxCancelled }] } = await q.query('SELECT COALESCE(MAX(ticket_no), 0)::int AS "maxCancelled" FROM cancelled_tickets');
      await q.query(
        `UPDATE students SET full_name = $2, gender = $3, birth_date = $4, citizenship = $5, fin = $6, email = $7, school = $8, grade = $9,
           id_file = $10, ticket_no = $11, ticket_code = $12, password_hash = NULL WHERE id = $1`,
        [t.id, m.name, m.gender, m.dob, m.cit, m.fin, m.email, m.school, m.grade, fileName, Math.max(last, maxCancelled) + 1, newTicketCode()]);
      await q.query('DELETE FROM student_sessions WHERE student_id = $1', [t.id]);
    });
  } catch (err) {
    await removeFile(fileName).catch(() => {});
    throw err;
  }
  await removeFile(t.id_file).catch(() => {});
  const { rows: [registration] } = await query('SELECT * FROM registrations WHERE id = $1', [t.registration_id]);
  await sendCancelledEmail({ registration, name: t.full_name, email: t.email, ticketNo: t.ticket_no }).catch((er) => console.error(`[mail] ${er.message}`));
  await sendTicketEmail(t.id).catch((er) => console.error(`[mail] ${er.message}`));
  res.redirect(303, '/my?ok=replaced');
});

studentPages.get('/my/ticket.png', async (req, res) => {
  privateHeaders(res);
  const s = await currentStudent(req);
  if (!s || s.status !== 'paid' || !s.ticket_no) return res.status(404).end();
  res.set('Content-Type', 'image/png');
  if (req.query.download) res.set('Content-Disposition', `attachment; filename="bilet-${pad(s.ticket_no)}.png"`);
  res.send(ticketPng({ no: s.ticket_no, name: s.full_name, team: s.team_name, code: s.ticket_code }));
});

// ---------- demo inbox ----------
// Shows the confirmation emails of one registration, only to whoever has its payment link (the payer).

studentPages.get('/demo/mail/:paymentId', async (req, res) => {
  privateHeaders(res);
  if (!demoInboxOn() || !UUID_RE.test(req.params.paymentId)) return res.status(404).send(shell('Tapılmadı', '<div class="card"><h1>Tapılmadı</h1></div>'));
  const { rows } = await query(
    `SELECT d.id, d.to_email, d.subject, d.sent, d.created_at FROM demo_mails d
     JOIN payments p ON p.registration_id = d.registration_id
     WHERE p.id = $1 AND p.status = 'success' ORDER BY d.id`, [req.params.paymentId]);
  if (!rows.length) return res.status(404).send(shell('Tapılmadı', '<div class="card"><h1>Məktub tapılmadı</h1></div>'));
  const pick = rows.find((r) => String(r.id) === req.query.m) || rows[0];
  const base = `/demo/mail/${req.params.paymentId}`;
  res.send(shell('Demo poçt qutusu', `
    <div class="top"><a href="/index.html">← Sayta qayıt</a></div>
    <div class="card">
      <span class="tag warn">DEMO · göndərilən məktubların surəti</span>
      <h1>Poçt qutusu</h1>
      <p class="note">Bu səhifə qeydiyyatdan sonra hər iştirakçıya göndərilən təsdiq məktubunu göstərir. Məktubdakı “Şəxsi səhifəm” düyməsi iştirakçının öz səhifəsini açır.</p>
      ${rows.map((r) => `<a class="mail" href="${base}?m=${r.id}" ${r.id === pick.id ? 'style="border-color:#1565d8"' : ''}>
        <b>${esc(r.subject)}</b><br><small>Kimə: ${esc(r.to_email)} · ${r.sent ? 'real göndərildi' : 'yalnız demo (göndərilmədi)'}</small></a>`).join('')}
    </div>
    <div class="card" style="padding:12px"><iframe class="frame" sandbox="allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" src="${base}/${pick.id}" title="Məktub"></iframe></div>`));
});

// the email itself, shown inside the inbox frame
studentPages.get('/demo/mail/:paymentId/:mailId', async (req, res) => {
  privateHeaders(res);
  if (!demoInboxOn() || !UUID_RE.test(req.params.paymentId) || !/^\d+$/.test(req.params.mailId)) return res.status(404).end();
  const { rows } = await query(
    `SELECT d.html FROM demo_mails d JOIN payments p ON p.registration_id = d.registration_id
     WHERE p.id = $1 AND p.status = 'success' AND d.id = $2`, [req.params.paymentId, Number(req.params.mailId)]);
  if (!rows.length) return res.status(404).end();
  // the inbox page may show this one inside its frame; links in it open in the full window
  res.set('Content-Security-Policy', "default-src 'none'; img-src data:; style-src 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'");
  res.removeHeader('X-Frame-Options');
  res.send(`<!doctype html><meta charset="utf-8"><base target="_top">${rows[0].html}`);
});
