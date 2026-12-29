// The confirmation email: email-safe HTML (tables + inline styles) and a plain-text copy.
import { config } from './config.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(3, '0');

export function confirmationEmail({ person, registration, members, pageUrl }) {
  const team = registration.kind === 'team' ? registration.team_name : null;
  const site = config.publicUrl;
  const subject = `Qeydiyyat təsdiqləndi · STEAM Innovation Bootcamp ${config.eventYear} · Bilet №${pad(person.ticket_no)}`;
  const lead = team
    ? `Əla xəbər — <b>“${esc(team)}”</b> komandasının üzvü kimi STEAM Innovation Bootcamp ${esc(config.eventYear)} üçün qeydiyyatınız təsdiqləndi.`
    : `Əla xəbər — STEAM Innovation Bootcamp ${esc(config.eventYear)} üçün qeydiyyatınız təsdiqləndi.`;

  const teamBlock = team ? `
    <tr><td style="padding:8px 32px 0">
      <p style="margin:0 0 8px;font:700 13px Arial,sans-serif;letter-spacing:2px;color:#5a6480">KOMANDA ÜZVLƏRİ</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6ebf5;border-radius:12px">
        ${members.map((m) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #eef1f7;font:15px Arial,sans-serif;color:#1c2540">${esc(m.full_name)}${m.id === person.id ? ' <b style="color:#1565d8">(siz)</b>' : ''}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #eef1f7;font:700 14px Arial,sans-serif;color:#0a2459;text-align:right">№${pad(m.ticket_no)}</td></tr>`).join('')}
      </table>
    </td></tr>` : '';

  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 0">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden">

  <tr><td style="background:#0a2459;padding:28px 32px">
    <span style="display:inline-block;padding:6px 14px;border-radius:99px;background:#e6f6ea;color:#1f7a3d;font:700 13px Arial,sans-serif">✓ Qeydiyyat təsdiqləndi</span>
    <h1 style="margin:16px 0 6px;font:900 28px Arial,sans-serif;color:#ffffff">STEAM Innovation Bootcamp ${esc(config.eventYear)}</h1>
    <p style="margin:0;font:15px/1.6 Arial,sans-serif;color:#c9d6f2">Elm, texnologiya, mühəndislik, incəsənət və riyaziyyatı birləşdirən dörd günlük intensiv proqram.</p>
  </td></tr>

  <tr><td style="padding:20px 32px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7ff;border-radius:14px">
      <tr>
        <td style="padding:14px 18px;font:13px Arial,sans-serif;color:#5a6480">Tarix<br><b style="font-size:15px;color:#0a2459">${esc(config.eventDates)}</b></td>
        <td style="padding:14px 18px;font:13px Arial,sans-serif;color:#5a6480">Məkan<br><b style="font-size:15px;color:#0a2459">${esc(config.eventPlace)}</b></td>
      </tr>
    </table>
  </td></tr>

  <tr><td style="padding:24px 32px 8px;font:16px/1.65 Arial,sans-serif;color:#1c2540">
    <p style="margin:0 0 12px">Salam, <b>${esc(person.full_name)}</b>,</p>
    <p style="margin:0 0 12px">${lead}</p>
    <p style="margin:0">${esc(registration.amount_azn)} AZN ödənişiniz qəbul olundu və yeriniz rezerv edildi.</p>
  </td></tr>

  <tr><td style="padding:16px 32px 4px">
    <p style="margin:0 0 10px;font:700 13px Arial,sans-serif;letter-spacing:2px;color:#5a6480">GİRİŞ BİLETİNİZ · №${pad(person.ticket_no)}</p>
    <img src="cid:ticket" width="536" alt="Giriş bileti №${pad(person.ticket_no)}" style="display:block;width:100%;max-width:536px;height:auto;border-radius:14px">
    <p style="margin:10px 0 0;font:14px/1.6 Arial,sans-serif;color:#5a6480">Bilet bu məktuba əlavə olunub. Onu telefonunuzda saxlayın və girişdə göstərin. Nömrə qeydiyyat ardıcıllığınızı göstərir.</p>
  </td></tr>
  ${teamBlock}
  <tr><td style="padding:24px 32px">
    <p style="margin:0 0 10px;font:700 13px Arial,sans-serif;letter-spacing:2px;color:#5a6480">NÖVBƏTİ ADDIMLAR</p>
    <p style="margin:0 0 16px;font:15px/1.65 Arial,sans-serif;color:#1c2540">Proqram, məkan və təlimçilər haqqında ətraflı məlumat tezliklə e-poçtla göndəriləcək. O vaxta qədər yarış qaydaları ilə tanış olun.</p>
    ${pageUrl ? `<a href="${esc(pageUrl)}" style="display:inline-block;padding:13px 22px;margin:0 8px 8px 0;border-radius:12px;background:#0a2459;color:#ffffff;font:700 15px Arial,sans-serif;text-decoration:none">Şəxsi səhifəm</a>` : ''}
    <a href="${esc(site)}/rules.html" style="display:inline-block;padding:13px 22px;border-radius:12px;background:#ffc83d;color:#0a2459;font:700 15px Arial,sans-serif;text-decoration:none">Qaydaları oxuyun</a>
  </td></tr>

  <tr><td style="padding:20px 32px 28px;border-top:1px solid #eef1f7;font:14px/1.6 Arial,sans-serif;color:#5a6480">
    Sualınız var? <a href="mailto:${esc(config.contactNotifyTo)}" style="color:#1565d8">${esc(config.contactNotifyTo)}</a> ünvanına yazın.<br><br>
    Hörmətlə,<br><b style="color:#0a2459">STEAM Innovation Bootcamp təşkilat komandası</b>
  </td></tr>
</table>
</td></tr></table>`;

  const text = [
    `Qeydiyyat təsdiqləndi — STEAM Innovation Bootcamp ${config.eventYear}`,
    '',
    `Tarix: ${config.eventDates}`,
    `Məkan: ${config.eventPlace}`,
    '',
    `Salam, ${person.full_name},`,
    '',
    team
      ? `Əla xəbər — "${team}" komandasının üzvü kimi qeydiyyatınız təsdiqləndi.`
      : 'Əla xəbər — qeydiyyatınız təsdiqləndi.',
    `${registration.amount_azn} AZN ödənişiniz qəbul olundu və yeriniz rezerv edildi.`,
    '',
    `Giriş biletiniz: №${pad(person.ticket_no)} (bu məktuba əlavə olunub). Girişdə göstərin.`,
    ...(pageUrl ? ['', `Şəxsi səhifəniz (linki heç kimlə paylaşmayın): ${pageUrl}`] : []),
    ...(team ? ['', 'Komanda üzvləri:', ...members.map((m) => `  №${pad(m.ticket_no)}  ${m.full_name}`)] : []),
    '',
    `Qaydalar: ${site}/rules.html`,
    `Suallar: ${config.contactNotifyTo}`,
    '',
    'Hörmətlə,',
    'STEAM Innovation Bootcamp təşkilat komandası',
  ].join('\n');

  return { subject, html, text };
}
