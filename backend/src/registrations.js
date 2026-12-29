import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { config } from './config.js';
import { query, tx } from './db.js';
import { validateRegistration, imageType } from './validate.js';
import { sendMail, inlineHtml } from './mailer.js';
import { ticketPng } from './ticket.js';
import { saveFile, removeFile } from './storage.js';
import { confirmationEmail } from './email-templates.js';
import { hashToken, demoInboxOn } from './student-page.js';


const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: config.teamMax, fields: 2, fieldSize: 64 * 1024 },
});

// a registration holds places while it is paid, or while its payment is still fresh
const ACTIVE = `(r.status = 'paid' OR (r.status = 'pending' AND r.created_at > now() - make_interval(mins => ${Number(config.pendingMinutes)})))`;

async function placesTaken(q = query) {
  const { rows } = await q(`
    SELECT
      (SELECT count(*) FROM students s JOIN registrations r ON r.id = s.registration_id WHERE ${ACTIVE})::int AS students,
      (SELECT count(*) FROM registrations r WHERE r.kind = 'team' AND ${ACTIVE})::int AS teams`);
  return rows[0];
}

function deadlinePassed() {
  return config.deadline && Date.now() > Date.parse(config.deadline);
}

export const router = express.Router();

router.get('/api/stats', async (req, res) => {
  const t = await placesTaken();
  res.json({
    studentsLeft: Math.max(0, config.maxStudents - t.students),
    teamsLeft: Math.max(0, config.maxTeams - t.teams),
    deadline: config.deadline || null,
    open: !deadlinePassed(),
  });
});

router.post('/api/register', upload.any(), async (req, res) => {
  let body;
  try {
    body = JSON.parse(req.body?.data || '');
  } catch {
    return res.status(400).json({ status: 'invalid', errors: { form: 'data' } });
  }

  const v = validateRegistration(body);
  const files = {};
  for (const f of req.files || []) {
    const m = /^file_(\d)$/.exec(f.fieldname);
    if (m) files[Number(m[1])] = f;
  }
  const errors = v.errors || {};
  (v.members || []).forEach((_, i) => {
    const f = files[i];
    if (!f || !imageType(f.buffer)) (errors[i] ||= {}).file = f ? 'e.type' : 'e.req';
  });
  if (Object.keys(errors).length) return res.status(400).json({ status: 'invalid', errors });
  if (deadlinePassed()) return res.json({ status: 'full' });

  // save the ID images under random names, outside the public site
  const saved = [];
  for (const [i] of v.members.entries()) {
    const name = `${crypto.randomUUID()}.${imageType(files[i].buffer)}`;
    await saveFile(name, files[i].buffer);
    saved.push(name);
  }

  try {
    const result = await tx(async (t) => {
      await t.query('SELECT pg_advisory_xact_lock(424242)'); // one registration at a time, so places can't be oversold
      const fins = v.members.map((m) => m.fin);
      const dup = await t.query(
        `SELECT 1 FROM students s JOIN registrations r ON r.id = s.registration_id
         WHERE s.fin = ANY($1::text[]) AND ${ACTIVE} LIMIT 1`, [fins]);
      if (dup.rows.length) return { status: 'duplicate' };

      const taken = await placesTaken(t.query);
      if (taken.students + v.members.length > config.maxStudents) return { status: 'full' };
      if (v.kind === 'team' && taken.teams + 1 > config.maxTeams) return { status: 'full' };

      const amount = v.kind === 'team' ? config.priceTeam : config.priceSolo;
      const reg = await t.query(
        'INSERT INTO registrations (kind, team_name, amount_azn) VALUES ($1, $2, $3) RETURNING id',
        [v.kind, v.teamName, amount]);
      const regId = reg.rows[0].id;
      for (const [i, m] of v.members.entries()) {
        await t.query(
          `INSERT INTO students (registration_id, position, full_name, gender, birth_date, citizenship, fin, email, school, grade, id_file)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [regId, i + 1, m.name, m.gender, m.dob, m.cit, m.fin, m.email, m.school, m.grade, saved[i]]);
      }
      const pay = await t.query(
        'INSERT INTO payments (registration_id, provider, amount_azn) VALUES ($1, $2, $3) RETURNING id',
        [regId, config.paymentProvider, amount]);
      return { status: 'payment_required', payUrl: `/pay/${pay.rows[0].id}`, retryUrl: `/pay/retry/${regId}` };
    });
    if (result.status !== 'payment_required') for (const n of saved) await removeFile(n);
    res.json(result);
  } catch (err) {
    for (const n of saved) await removeFile(n).catch(() => {});
    throw err;
  }
});

// ---------- Test payment page (PAYMENT_PROVIDER=mock) ----------
// Stands in for the bank's payment page. No real money moves.
const UUID_RE = /^[0-9a-f-]{36}$/i;

async function loadPayment(id) {
  if (!UUID_RE.test(id)) return null;
  const { rows } = await query(
    `SELECT p.*, r.kind, r.team_name, r.status AS reg_status, r.created_at AS reg_created
     FROM payments p JOIN registrations r ON r.id = p.registration_id WHERE p.id = $1`, [id]);
  return rows[0] || null;
}

const page = (body) => `<!doctype html><html lang="az"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Test ödənişi</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a2459;font-family:system-ui,sans-serif}
.card{background:#fff;border-radius:24px;padding:32px;width:min(92vw,420px);text-align:center}
.tag{display:inline-block;padding:6px 12px;border-radius:99px;background:#fff6dc;color:#8a6100;font-size:13px;font-weight:700}
h1{color:#0a2459;margin:16px 0 4px}.amt{font-size:40px;font-weight:900;color:#0a2459;margin:12px 0}
button{width:100%;padding:14px;border:0;border-radius:14px;font-size:16px;font-weight:700;margin-top:10px;cursor:pointer}
.ok{background:#f6b600;color:#0a2459}.bad{background:#eef2fa;color:#e8452c}p{color:#555}</style>
<div class="card">${body}</div></html>`;

router.get('/pay/:id', async (req, res) => {
  const p = await loadPayment(req.params.id);
  if (!p || config.paymentProvider !== 'mock') return res.status(404).send(page('<h1>Tapılmadı</h1>'));
  if (p.status !== 'pending' || p.reg_status !== 'pending') return res.redirect(resultUrl(p.reg_status === 'paid' ? p.kind : 'fail', p.status === 'success' ? p.id : null));
  res.send(page(`<span class="tag">TEST REJİMİ · real pul çəkilmir</span>
    <h1>${p.kind === 'team' ? 'Komanda qeydiyyatı' : 'Fərdi qeydiyyat'}</h1>
    <div class="amt">${p.amount_azn} AZN</div>
    <form method="post" action="/pay/${p.id}"><input type="hidden" name="result" value="success"><button class="ok">Uğurlu ödəniş (test)</button></form>
    <form method="post" action="/pay/${p.id}"><input type="hidden" name="result" value="fail"><button class="bad">Uğursuz ödəniş (test)</button></form>
    <p>Bu səhifə bankın ödəniş səhifəsini əvəz edir.</p>`));
});

// after a successful payment the result page also links to the demo inbox of that payment
function resultUrl(kind, paymentId) {
  const q = paymentId && demoInboxOn() ? `?mail=${paymentId}` : '';
  if (kind === 'team') return `/auth-bootstrap/result.html${q}#team-success`;
  if (kind === 'solo') return `/auth-bootstrap/result.html${q}#solo-success`;
  return '/auth-bootstrap/result.html#payment';
}

router.post('/pay/:id', express.urlencoded({ extended: false, limit: '1kb' }), async (req, res) => {
  const p = await loadPayment(req.params.id);
  if (!p || config.paymentProvider !== 'mock') return res.status(404).send(page('<h1>Tapılmadı</h1>'));
  if (p.status !== 'pending' || p.reg_status !== 'pending') return res.redirect(resultUrl(p.reg_status === 'paid' ? p.kind : 'fail', p.status === 'success' ? p.id : null));
  const ok = req.body.result === 'success';
  await confirmPayment(p.id, ok);
  res.redirect(resultUrl(ok ? p.kind : 'fail', ok ? p.id : null));
});

// "Try again" on the failed-payment screen: a fresh payment for the same registration
router.get('/pay/retry/:regId', async (req, res) => {
  if (!UUID_RE.test(req.params.regId)) return res.status(404).send(page('<h1>Tapılmadı</h1>'));
  const { rows } = await query(
    `SELECT r.* FROM registrations r WHERE r.id = $1 AND ${ACTIVE}`, [req.params.regId]);
  const r = rows[0];
  if (!r) return res.status(410).send(page('<h1>Vaxt bitdi</h1><p>Zəhmət olmasa yenidən qeydiyyatdan keçin.</p>'));
  if (r.status === 'paid') return res.redirect(resultUrl(r.kind));
  const pay = await query('INSERT INTO payments (registration_id, provider, amount_azn) VALUES ($1, $2, $3) RETURNING id',
    [r.id, config.paymentProvider, r.amount_azn]);
  res.redirect(`/pay/${pay.rows[0].id}`);
});

// The one place that marks a payment. A real bank's callback will call this too.
export async function confirmPayment(paymentId, ok) {
  const done = await tx(async (t) => {
    const { rows } = await t.query(
      `UPDATE payments SET status = $2, updated_at = now() WHERE id = $1 AND status = 'pending' RETURNING registration_id`,
      [paymentId, ok ? 'success' : 'failed']);
    if (!rows.length || !ok) return null;
    const reg = await t.query(
      `UPDATE registrations SET status = 'paid', paid_at = now() WHERE id = $1 AND status = 'pending' RETURNING *`,
      [rows[0].registration_id]);
    if (!reg.rows.length) return null;

    // ticket numbers follow the order in which registrations are confirmed: 001, 002, 003...
    await t.query('SELECT pg_advisory_xact_lock(424243)');
    const { rows: [{ last }] } = await t.query('SELECT COALESCE(MAX(ticket_no), 0)::int AS last FROM students');
    await t.query(
      `UPDATE students s SET ticket_no = $2 + o.n
       FROM (SELECT id, row_number() OVER (ORDER BY position) AS n FROM students WHERE registration_id = $1) o
       WHERE s.id = o.id`, [reg.rows[0].id, last]);
    return reg.rows[0];
  });
  if (!done) return;
  await sendConfirmation(done);
}

async function sendConfirmation(registration) {
  const { rows: members } = await query(
    'SELECT id, full_name, email, ticket_no FROM students WHERE registration_id = $1 ORDER BY position', [registration.id]);
  for (const person of members) {
    try {
      // secret link to the student's own page; only its hash is kept, so the link exists only in the email
      const token = crypto.randomBytes(24).toString('base64url');
      await query('UPDATE students SET page_token_hash = $2 WHERE id = $1', [person.id, hashToken(token)]);
      const pageUrl = `${config.publicUrl}/my/${token}`;
      const mail = confirmationEmail({ person, registration, members, pageUrl });
      const png = ticketPng({ no: person.ticket_no, name: person.full_name, team: registration.team_name });
      const attachments = [{ filename: `bilet-${String(person.ticket_no).padStart(3, '0')}.png`, content: png, cid: 'ticket' }];
      const sent = await sendMail({ to: person.email, ...mail, attachments });
      // demo inbox copy, shown to the person who paid (see /demo/mail)
      await query('INSERT INTO demo_mails (registration_id, to_email, subject, html, sent) VALUES ($1, $2, $3, $4, $5)',
        [registration.id, person.email, mail.subject, inlineHtml(mail.html, attachments), sent]);
    } catch (e) {
      // the registration is already paid and saved; a ticket/email problem is only logged
      console.error(`[mail] could not prepare the email for ${person.email}: ${e.message}`);
    }
  }
}

// paid registrations made before ticket numbers existed get numbers in the order they were paid
export async function backfillTicketNumbers() {
  await query(`
    UPDATE students s SET ticket_no = m.last + o.n
    FROM (SELECT s.id, row_number() OVER (ORDER BY r.paid_at, s.position) AS n
          FROM students s JOIN registrations r ON r.id = s.registration_id
          WHERE r.status = 'paid' AND s.ticket_no IS NULL) o,
         (SELECT COALESCE(MAX(ticket_no), 0) AS last FROM students) m
    WHERE s.id = o.id`);
}
