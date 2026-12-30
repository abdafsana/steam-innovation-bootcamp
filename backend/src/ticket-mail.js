// Ticket emails, used after payment and after a change on the personal page.
// Everyone gets their ticket. Only the account holder (an individual, or a team's leader)
// also gets the sign-in: a new password, made each time and stored only as a hash.
import crypto from 'node:crypto';
import { config } from './config.js';
import { query } from './db.js';
import { sendMail, inlineHtml } from './mailer.js';
import { ticketPng } from './ticket.js';
import { confirmationEmail, cancelledEmail } from './email-templates.js';
import { hashPassword } from './security.js';

// 10 characters without look-alikes (0/o, 1/l/i), shown as xxxxx-xxxxx
const PW_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const pick = (alphabet, n) => Array.from(crypto.randomBytes(n), (b) => alphabet[b % alphabet.length]).join('');
export const newStudentPassword = () => `${pick(PW_ALPHABET, 5)}-${pick(PW_ALPHABET, 5)}`;

// the code printed on the ticket and typed in at the door: XXXX-XXXX, capitals and digits without look-alikes
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newTicketCode = () => `${pick(CODE_ALPHABET, 4)}-${pick(CODE_ALPHABET, 4)}`;

// Turned off with DEMO_INBOX=off once real email works.
export const demoInboxOn = () => process.env.DEMO_INBOX !== 'off';

export const isAccountHolder = (kind, position) => kind === 'solo' || position === 1;

// sends one student their ticket (and, if they hold the account, a fresh password)
export async function sendTicketEmail(studentId) {
  const { rows: [person] } = await query(
    `SELECT s.id, s.position, s.full_name, s.email, s.ticket_no, s.ticket_code, r.id AS registration_id
     FROM students s JOIN registrations r ON r.id = s.registration_id WHERE s.id = $1`, [studentId]);
  if (!person) return false;
  const { rows: [registration] } = await query('SELECT * FROM registrations WHERE id = $1', [person.registration_id]);
  const { rows: members } = await query(
    'SELECT id, position, full_name, email, ticket_no FROM students WHERE registration_id = $1 ORDER BY position', [registration.id]);

  let login = null;
  if (isAccountHolder(registration.kind, person.position)) {
    const password = newStudentPassword();
    await query('UPDATE students SET password_hash = $2 WHERE id = $1', [person.id, hashPassword(password)]);
    login = { url: `${config.publicUrl}/login`, email: person.email, password, leader: registration.kind === 'team' };
  }
  const mail = confirmationEmail({ person, registration, members, login });
  const png = ticketPng({ no: person.ticket_no, name: person.full_name, team: registration.team_name, code: person.ticket_code });
  const attachments = [{ filename: `bilet-${String(person.ticket_no).padStart(3, '0')}.png`, content: png, cid: 'ticket' }];
  const sent = await sendMail({ to: person.email, ...mail, attachments });
  // demo inbox copy, shown to the person who paid (see /demo/mail); not kept once real email is on
  if (demoInboxOn()) {
    await query('INSERT INTO demo_mails (registration_id, to_email, subject, html, sent) VALUES ($1, $2, $3, $4, $5)',
      [registration.id, person.email, mail.subject, inlineHtml(mail.html, attachments), sent]);
  }
  return sent;
}

// tells a replaced team member that their ticket no longer works
export async function sendCancelledEmail({ registration, name, email, ticketNo }) {
  const mail = cancelledEmail({ registration, name, ticketNo });
  const sent = await sendMail({ to: email, ...mail });
  if (demoInboxOn()) {
    await query('INSERT INTO demo_mails (registration_id, to_email, subject, html, sent) VALUES ($1, $2, $3, $4, $5)',
      [registration.id, email, mail.subject, mail.html, sent]);
  }
  return sent;
}

// paid students from before ticket codes existed get one
export async function backfillTicketCodes() {
  const { rows } = await query('SELECT id FROM students WHERE ticket_no IS NOT NULL AND ticket_code IS NULL');
  for (const r of rows) {
    for (let tries = 0; tries < 5; tries++) {
      try { await query('UPDATE students SET ticket_code = $2 WHERE id = $1', [r.id, newTicketCode()]); break; } catch { /* code taken: try another */ }
    }
  }
}
