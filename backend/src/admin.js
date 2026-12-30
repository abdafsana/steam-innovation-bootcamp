// Admin area: login with password + 2-step code, secure session cookie,
// lockout after failed attempts, role checks, CSRF protection and an audit log.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { readFile } from './storage.js';
import { query } from './db.js';
import { xlsx } from './xlsx.js';
import { verifyPassword, verifyTotp, decrypt, DUMMY_HASH, sha256, randomToken } from './security.js';

const here = path.dirname(fileURLToPath(import.meta.url));

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;
const COOKIE = config.cookieSecure ? '__Host-steam_admin' : 'steam_admin';

export const router = express.Router();

// admin pages and data must never be cached or indexed
router.use(['/admin', '/api/admin'], (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});

router.use('/admin', express.static(path.join(here, '..', 'admin'), { index: 'index.html' }));

async function audit(req, adminId, action, detail = null) {
  await query('INSERT INTO audit_log (admin_id, action, detail, ip) VALUES ($1, $2, $3, $4)',
    [adminId, action, detail, req.ip]);
}

function readCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

// ---------- login ----------
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

const FAIL = { error: config.admin2fa ? 'Wrong username, password or code.' : 'Wrong username or password.' };

// tells the login page whether to ask for the 6-digit code
router.get('/api/admin/login-options', (req, res) => res.json({ code: config.admin2fa }));

router.post('/api/admin/login', loginLimiter, express.json({ limit: '2kb' }), async (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase().slice(0, 64);
  const password = String(req.body?.password || '').slice(0, 256);
  const code = String(req.body?.code || '').trim();

  const { rows } = await query('SELECT * FROM admins WHERE username = $1', [username]);
  const admin = rows[0];

  if (admin?.locked_until && new Date(admin.locked_until) > new Date()) {
    verifyPassword(password, DUMMY_HASH);
    await audit(req, admin.id, 'login_locked');
    return res.status(423).json({ error: `Account locked after too many failed attempts. Try again in ${LOCK_MINUTES} minutes.` });
  }

  const passOk = verifyPassword(password, admin ? admin.password_hash : DUMMY_HASH);
  const step = !(admin && passOk) ? null
    : config.admin2fa ? verifyTotp(decrypt(admin.totp_secret), code, Number(admin.last_totp_step))
    : Number(admin.last_totp_step) || 0;

  if (!admin || !passOk || step === null) {
    if (admin) {
      // a lock that has run out starts a fresh count of 5 tries
      const lockOver = admin.locked_until && new Date(admin.locked_until) <= new Date();
      const fails = (lockOver ? 0 : admin.failed_attempts) + 1;
      await query(
        `UPDATE admins SET failed_attempts = $2,
           locked_until = CASE WHEN $2 >= ${MAX_FAILS} THEN now() + interval '${LOCK_MINUTES} minutes' ELSE NULL END
         WHERE id = $1`, [admin.id, fails]);
      await audit(req, admin.id, 'login_failed', fails >= MAX_FAILS ? 'account locked' : null);
    } else {
      await audit(req, null, 'login_failed', 'unknown user');
    }
    return res.status(401).json(FAIL);
  }

  await query('UPDATE admins SET failed_attempts = 0, locked_until = NULL, last_totp_step = $2 WHERE id = $1', [admin.id, step]);
  await query('DELETE FROM admin_sessions WHERE expires_at < now()');

  const token = randomToken();
  const csrf = randomToken();
  await query(
    `INSERT INTO admin_sessions (token_hash, admin_id, csrf_token, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(hours => $4))`,
    [sha256(token), admin.id, csrf, config.sessionHours]);
  await audit(req, admin.id, 'login_ok');

  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    path: '/',
    maxAge: config.sessionHours * 3600 * 1000,
  });
  res.json({ username: admin.username, role: admin.role, csrf });
});

// ---------- session check for every admin data route ----------
async function requireAdmin(req, res, next) {
  const token = readCookie(req, COOKIE);
  if (!token) return res.status(401).json({ error: 'Not signed in.' });
  const { rows } = await query(
    `SELECT s.csrf_token, a.id, a.username, a.role FROM admin_sessions s
     JOIN admins a ON a.id = s.admin_id WHERE s.token_hash = $1 AND s.expires_at > now()`, [sha256(token)]);
  if (!rows.length) return res.status(401).json({ error: 'Session expired.' });
  req.admin = rows[0];
  req.sessionHash = sha256(token);

  // anything that changes data needs the CSRF token and must come from this site
  if (!['GET', 'HEAD'].includes(req.method)) {
    const origin = req.get('origin');
    if (origin && origin !== config.publicUrl) return res.status(403).json({ error: 'Bad origin.' });
    if (req.get('x-csrf-token') !== req.admin.csrf_token) return res.status(403).json({ error: 'Bad CSRF token.' });
  }
  next();
}

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.admin.role) ? next() : res.status(403).json({ error: 'Not allowed for your role.' });

const adminApi = express.Router();
adminApi.use(requireAdmin);
router.use('/api/admin', adminApi);

adminApi.get('/me', (req, res) => {
  res.json({ username: req.admin.username, role: req.admin.role, csrf: req.admin.csrf_token });
});

adminApi.post('/logout', async (req, res) => {
  await query('DELETE FROM admin_sessions WHERE token_hash = $1', [req.sessionHash]);
  await audit(req, req.admin.id, 'logout');
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});

// door check: is this ticket code still valid? (any admin role; every check is logged)
adminApi.get('/ticket/:code', async (req, res) => {
  const code = String(req.params.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 8) return res.json({ result: 'unknown' });
  const pretty = `${code.slice(0, 4)}-${code.slice(4)}`;
  const { rows } = await query(
    `SELECT s.full_name, s.ticket_no, r.kind, r.team_name, r.status FROM students s JOIN registrations r ON r.id = s.registration_id
     WHERE s.ticket_code = $1`, [pretty]);
  let out;
  if (rows.length) {
    const s = rows[0];
    out = s.status === 'paid'
      ? { result: 'valid', name: s.full_name, ticket_no: s.ticket_no, team: s.kind === 'team' ? s.team_name : null }
      : { result: 'cancelled', name: s.full_name, ticket_no: s.ticket_no, reason: 'Qeydiyyat ləğv edilib' };
  } else {
    const { rows: c } = await query('SELECT full_name, ticket_no, cancelled_at FROM cancelled_tickets WHERE ticket_code = $1 ORDER BY id DESC LIMIT 1', [pretty]);
    out = c.length
      ? { result: 'cancelled', name: c[0].full_name, ticket_no: c[0].ticket_no, reason: 'Komanda lideri bu üzvü başqası ilə əvəz edib', when: c[0].cancelled_at }
      : { result: 'unknown' };
  }
  await audit(req, req.admin.id, 'ticket_check', `${pretty}: ${out.result}`);
  res.json(out);
});

// viewers see registrations without FIN numbers or ID documents
const maskFin = (fin) => fin.slice(0, 2) + '•••••';

adminApi.get('/registrations', async (req, res) => {
  const owner = req.admin.role === 'owner';
  const { rows: regs } = await query('SELECT * FROM registrations ORDER BY created_at DESC LIMIT 1000');
  const { rows: students } = await query(
    'SELECT id, registration_id, position, full_name, gender, birth_date, citizenship, fin, email, school, grade, ticket_no, ticket_code FROM students ORDER BY position');
  const byReg = {};
  for (const s of students) {
    (byReg[s.registration_id] ||= []).push({ ...s, fin: owner ? s.fin : maskFin(s.fin) });
  }
  res.json(regs.map((r) => ({ ...r, members: byReg[r.id] || [] })));
});

adminApi.get('/messages', async (req, res) => {
  const { rows } = await query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 1000');
  res.json(rows);
});

// ---------- owner only ----------
// safe download name: ticket + person, e.g. STEAM-0007_Mammadova_Aysel.jpg
const fileLabel = (s, ext) => ((s.ticket_no ? 'Bilet-' + String(s.ticket_no).padStart(3, '0') : 'student-' + s.id) + '_' + String(s.full_name || '').trim().replace(/\s+/g, '_'))
  .replace(/[əƏ]/g, (c) => (c === 'ə' ? 'e' : 'E')).replace(/ı/g, 'i').replace(/İ/g, 'I')
  .normalize('NFKD').replace(/[^\w.-]+/g, '').slice(0, 80) + '.' + ext;

adminApi.get('/file/:studentId', requireRole('owner'), async (req, res) => {
  const id = Number(req.params.studentId);
  if (!Number.isInteger(id)) return res.status(400).end();
  const { rows } = await query('SELECT id, id_file, ticket_no, full_name FROM students WHERE id = $1', [id]);
  const name = rows[0]?.id_file;
  if (!name || !/^[0-9a-f-]{36}\.(png|jpg)$/.test(name)) return res.status(404).end();
  const download = req.query.download === '1';
  await audit(req, req.admin.id, download ? 'download_id_file' : 'view_id_file', `student ${id}`);
  const data = await readFile(name);
  if (!data) return res.status(404).end();
  res.set('Content-Disposition', download ? `attachment; filename="${fileLabel(rows[0], name.slice(-3))}"` : 'inline');
  res.type(name.endsWith('.png') ? 'image/png' : 'image/jpeg').send(data);
});

adminApi.post('/registrations/:id/cancel', requireRole('owner'), async (req, res) => {
  const { rowCount } = await query(
    `UPDATE registrations SET status = 'cancelled' WHERE id = $1 AND status <> 'cancelled'`, [req.params.id]);
  await audit(req, req.admin.id, 'cancel_registration', req.params.id);
  res.json({ ok: rowCount > 0 });
});

// Excel: registrations and messages, each on its own sheet
adminApi.get('/export.xlsx', requireRole('owner'), async (req, res) => {
  const { rows } = await query(
    `SELECT r.kind, r.team_name, r.status, r.amount_azn, r.created_at, r.paid_at,
            s.ticket_no, s.position, s.full_name, s.gender, s.birth_date, s.citizenship, s.fin, s.email, s.school, s.grade, s.id_file
     FROM registrations r JOIN students s ON s.registration_id = r.id ORDER BY r.created_at, s.position`);
  const msgs = (await query('SELECT created_at, name, email, topic, message FROM messages ORDER BY created_at DESC')).rows;
  // ID pictures go into the last column, next to each student's details
  const images = [];
  for (const [k, r] of rows.entries()) {
    if (!r.id_file || !/^[0-9a-f-]{36}\.(png|jpg)$/.test(r.id_file)) continue;
    const data = await readFile(r.id_file);
    if (data) images.push({ row: k, col: 16, data, type: r.id_file.endsWith('.png') ? 'png' : 'jpeg' });
  }
  const d = (v) => (v instanceof Date ? v.toISOString().replace('T', ' ').slice(0, 16) : v ?? '');
  const day = (v) => (v instanceof Date ? [v.getDate(), v.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('.') + '.' + v.getFullYear() : v ?? '');
  const gender = { F: 'Qadın', M: 'Kişi' };
  const kind = { solo: 'Fərdi', team: 'Komanda' };
  const status = { paid: 'Ödənilib', pending: 'Gözləyir', cancelled: 'Ləğv edilib', failed: 'Uğursuz' };
  const book = xlsx([
    {
      name: 'Qeydiyyatlar',
      header: ['Bilet', 'Növ', 'Komanda', 'Status', 'Məbləğ (AZN)', 'Yaradılıb', 'Ödənilib', 'Üzv №', 'Soyad, ad, ata adı',
        'Cins', 'Doğum tarixi', 'Vətəndaşlıq', 'FİN', 'E-poçt', 'Məktəb', 'Sinif', 'Şəxsiyyət vəsiqəsi'],
      rows: rows.map((r) => [r.ticket_no ? String(r.ticket_no).padStart(3, '0') : '', kind[r.kind] || r.kind, r.team_name, status[r.status] || r.status, r.amount_azn, d(r.created_at), d(r.paid_at),
        r.position, r.full_name, gender[r.gender] || r.gender, day(r.birth_date), r.citizenship, r.fin, r.email, r.school, r.grade, '']),
      images
    },
    { name: 'Mesajlar', header: ['Tarix', 'Ad, soyad', 'E-poçt', 'Mövzu', 'Mesaj'], rows: msgs.map((m) => [d(m.created_at), m.name, m.email, m.topic, m.message]) }
  ]);
  await audit(req, req.admin.id, 'export_xlsx', `${rows.length} rows, ${msgs.length} messages`);
  res.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.set('Content-Disposition', 'attachment; filename="steam-bootcamp.xlsx"');
  res.send(book);
});

adminApi.get('/audit', requireRole('owner'), async (req, res) => {
  const { rows } = await query(
    `SELECT l.*, a.username FROM audit_log l LEFT JOIN admins a ON a.id = l.admin_id
     ORDER BY l.created_at DESC LIMIT 300`);
  res.json(rows);
});
