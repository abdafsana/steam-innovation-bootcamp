// Sends emails through an SMTP account (MAIL_MODE=smtp, e.g. Gmail),
// and always keeps a copy in backend/outbox (one folder per email: open email.html).
// With MAIL_MODE=outbox, or while the SMTP password is missing, emails are only saved, not sent.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { config } from './config.js';

const outbox = process.env.OUTBOX_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'outbox');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// MAIL_MODE=gmail-relay: post each email over HTTPS to a Google Apps Script that sends it from your Gmail
// (scripts/gmail-relay.gs). Works on hosts that block SMTP, like Render's free plan.
const relay = { url: process.env.GMAIL_RELAY_URL || '', secret: process.env.GMAIL_RELAY_SECRET || '' };
const useRelay = config.mailMode === 'gmail-relay' && /^https:\/\/script\.google\.com\//.test(relay.url) && relay.secret.length >= 32;
if (config.mailMode === 'gmail-relay') console.log(useRelay ? '[mail] sending through your Gmail (Apps Script relay)' : '[mail] MAIL_MODE=gmail-relay but GMAIL_RELAY_URL / GMAIL_RELAY_SECRET are missing or wrong: emails are only saved.');

async function sendViaRelay({ to, subject, text, html, attachments }) {
  const fromName = (/^(.*?)\s*</.exec(config.mailFrom) || [])[1] || 'STEAM Innovation Bootcamp';
  const r = await fetch(relay.url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ secret: relay.secret, to, subject, text, html, fromName,
      attachments: attachments.map((a) => ({ filename: a.filename, cid: a.cid, type: 'image/png', base64: a.content.toString('base64') })) }),
    redirect: 'follow',
    signal: AbortSignal.timeout(30000),
  });
  let res = {};
  try { res = JSON.parse(await r.text()); } catch { throw new Error(`relay answered HTTP ${r.status}, not JSON`); }
  if (!res.ok) throw new Error(`relay: ${res.error || 'unknown error'}`);
}

let transport = null;
if (config.mailMode === 'smtp') {
  if (!config.smtp.user || !config.smtp.pass) {
    console.warn('[mail] MAIL_MODE=smtp but SMTP_USER / SMTP_PASS are empty in .env: emails are only saved to outbox.');
  } else {
    transport = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
    transport.verify().then(
      () => console.log(`[mail] sending through ${config.smtp.host} as ${config.smtp.user}`),
      (e) => console.warn(`[mail] could not sign in to ${config.smtp.host}: ${e.message}`));
  }
}

function saveCopy({ to, subject, text, html, attachments }, status) {
  const dir = path.join(outbox, `${Date.now()}-${to.replace(/[^a-z0-9@.]/gi, '_')}`);
  fs.mkdirSync(dir, { recursive: true });
  let body = html || `<pre style="font:14px/1.5 sans-serif">${esc(text)}</pre>`;
  for (const a of attachments) {
    fs.writeFileSync(path.join(dir, a.filename), a.content);
    if (a.cid) body = body.split(`cid:${a.cid}`).join(a.filename);
  }
  const head = `<div style="font:13px/1.6 monospace;background:#fff8d6;padding:10px 14px;border-bottom:1px solid #e6d58a">
    <b>Status:</b> ${esc(status)}<br><b>From:</b> ${esc(config.mailFrom)}<br><b>To:</b> ${esc(to)}<br><b>Subject:</b> ${esc(subject)}<br>
    <b>Attachments:</b> ${attachments.map((a) => esc(a.filename)).join(', ') || '—'}</div>`;
  fs.writeFileSync(path.join(dir, 'email.html'), `<!doctype html><meta charset="utf-8"><title>${esc(subject)}</title>${head}${body}`);
  if (text) fs.writeFileSync(path.join(dir, 'email.txt'), text);
}

// attachments: [{ filename, content (Buffer), cid? }]  (cid = shown inside the email as <img src="cid:...">)
// Never throws: a mail problem must not break a registration or a payment.
// html with the attached pictures put inline, for showing the email on a web page
export function inlineHtml(html, attachments = []) {
  let out = html;
  for (const a of attachments) if (a.cid) out = out.split(`cid:${a.cid}`).join(`data:image/png;base64,${a.content.toString('base64')}`);
  return out;
}

export async function sendMail({ to, subject, text, html, attachments = [] }) {
  const mail = { to, subject, text, html, attachments };
  if (useRelay) {
    try {
      await sendViaRelay(mail);
      saveCopy(mail, 'sent (Gmail relay)');
      console.log(`[mail] ${subject} -> ${to} (sent through Gmail)`);
      return true;
    } catch (e) {
      saveCopy(mail, `NOT sent: ${e.message}`);
      console.error(`[mail] failed to send to ${to}: ${e.message}`);
      return false;
    }
  }
  if (!transport) {
    saveCopy(mail, 'saved only (not sent)');
    console.log(`[mail] ${subject} -> ${to} (saved to outbox, not sent)`);
    return false;
  }
  try {
    await transport.sendMail({
      from: config.mailFrom,
      to,
      subject,
      text,
      html,
      attachments: attachments.map((a) => ({ filename: a.filename, content: a.content, cid: a.cid })),
    });
    saveCopy(mail, 'sent');
    console.log(`[mail] ${subject} -> ${to} (sent)`);
    return true;
  } catch (e) {
    saveCopy(mail, `NOT sent: ${e.message}`);
    console.error(`[mail] failed to send to ${to}: ${e.message}`);
    return false;
  }
}
