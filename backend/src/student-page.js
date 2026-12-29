// Two pages opened by secret links, no login or password:
//   /my/<token>          the student's own page (the link is only in their confirmation email)
//   /demo/mail/<payment> a copy of the confirmation emails, for demos while real email can't be sent
import crypto from 'node:crypto';
import express from 'express';
import { config } from './config.js';
import { query } from './db.js';
import { ticketPng } from './ticket.js';

export const studentPages = express.Router();

export const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(3, '0');
const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;
const UUID_RE = /^[0-9a-f-]{36}$/i;

// these pages hold personal data: never cached, never indexed, the link is never passed on
function privateHeaders(res) {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Referrer-Policy', 'no-referrer');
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
</style><div class="wrap">${body}</div></html>`;

async function findStudent(token) {
  if (!TOKEN_RE.test(token)) return null;
  const { rows } = await query(
    `SELECT s.id, s.registration_id, s.full_name, s.school, s.grade, s.ticket_no, s.email,
            r.kind, r.team_name, r.status, r.paid_at
     FROM students s JOIN registrations r ON r.id = s.registration_id
     WHERE s.page_token_hash = $1`, [hashToken(token)]);
  return rows[0] || null;
}

// ---------- the student's personal page ----------
studentPages.get('/my/:token', async (req, res) => {
  privateHeaders(res);
  const s = await findStudent(req.params.token);
  if (!s) return res.status(404).send(shell('Tapılmadı', '<div class="card"><h1>Səhifə tapılmadı</h1><p>Link səhvdir və ya artıq etibarlı deyil. Təsdiq məktubundakı linki yenidən açın.</p></div>'));
  const members = s.kind === 'team'
    ? (await query('SELECT id, full_name, ticket_no FROM students WHERE registration_id = $1 ORDER BY position', [s.registration_id])).rows
    : [];
  const paid = s.status === 'paid';
  const t = req.params.token;
  res.send(shell(`Şəxsi səhifə · ${s.full_name}`, `
    <div class="top"><a href="/index.html">← STEAM Innovation Bootcamp ${esc(config.eventYear)}</a></div>
    <div class="card">
      <span class="tag ${paid ? 'ok' : 'warn'}">${paid ? '✓ Qeydiyyat təsdiqləndi · Ödənilib' : 'Qeydiyyat aktiv deyil'}</span>
      <h1>Salam, ${esc(s.full_name)}</h1>
      <div class="grid">
        <div class="box">Bilet nömrəsi<b>№${pad(s.ticket_no)}</b></div>
        <div class="box">Növ<b>${s.kind === 'team' ? `Komanda · ${esc(s.team_name)}` : 'Fərdi'}</b></div>
        <div class="box">Tarix<b>${esc(config.eventDates)}</b></div>
        <div class="box">Məkan<b>${esc(config.eventPlace)}</b></div>
        <div class="box">Məktəb<b>${esc(s.school)}, ${esc(s.grade)}-ci sinif</b></div>
      </div>
    </div>
    ${paid && s.ticket_no ? `<div class="card"><h2>GİRİŞ BİLETİNİZ</h2>
      <img class="ticket" src="/my/${esc(t)}/ticket.png" alt="Bilet №${pad(s.ticket_no)}">
      <a class="btn" href="/my/${esc(t)}/ticket.png?download=1">Bileti yüklə</a>
      <a class="btn sec" href="/rules.html">Qaydaları oxu</a>
      <p class="note">Bileti telefonunuzda saxlayın və girişdə göstərin.</p></div>` : ''}
    ${members.length ? `<div class="card"><h2>KOMANDA ÜZVLƏRİ</h2><table>${members.map((m) =>
      `<tr><td>${esc(m.full_name)}${m.id === s.id ? ' <b style="color:#1565d8">(siz)</b>' : ''}</td><td>№${pad(m.ticket_no)}</td></tr>`).join('')}</table></div>` : ''}
    <p class="note" style="color:#c9d6f2">Bu səhifənin linki yalnız sizin e-poçtunuza göndərilib. Onu heç kimlə paylaşmayın.</p>`));
});

studentPages.get('/my/:token/ticket.png', async (req, res) => {
  privateHeaders(res);
  const s = await findStudent(req.params.token);
  if (!s || s.status !== 'paid' || !s.ticket_no) return res.status(404).end();
  res.set('Content-Type', 'image/png');
  if (req.query.download) res.set('Content-Disposition', `attachment; filename="bilet-${pad(s.ticket_no)}.png"`);
  res.send(ticketPng({ no: s.ticket_no, name: s.full_name, team: s.team_name }));
});

// ---------- demo inbox ----------
// Shows the confirmation emails of one registration, only to whoever has its payment link (the payer).
// Turned off with DEMO_INBOX=off once real email works.
export const demoInboxOn = () => process.env.DEMO_INBOX !== 'off';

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
