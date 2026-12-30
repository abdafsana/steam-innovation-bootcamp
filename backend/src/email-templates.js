// The confirmation email: email-safe HTML (tables + inline styles) and a plain-text copy.
import { config } from './config.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(3, '0');

export function confirmationEmail({ person, registration, members, login }) {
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
  ${login ? `<tr><td style="padding:20px 32px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px dashed #c9d6f2;border-radius:14px"><tr><td style="padding:18px 20px;font:15px/1.6 Arial,sans-serif;color:#1c2540">
      <p style="margin:0 0 10px;font:700 13px Arial,sans-serif;letter-spacing:2px;color:#5a6480">${login.leader ? 'KOMANDA PANELİNƏ GİRİŞ' : 'ŞƏXSİ KABİNETƏ GİRİŞ'}</p>
      <p style="margin:0 0 4px;color:#5a6480;font-size:13px">E-poçt</p><p style="margin:0 0 10px"><b>${esc(login.email)}</b></p>
      <p style="margin:0 0 4px;color:#5a6480;font-size:13px">Şifrə</p><p style="margin:0 0 14px;font:700 18px Consolas,monospace;letter-spacing:1px;color:#0a2459">${esc(login.password)}</p>
      <a href="${esc(login.url)}" style="display:inline-block;padding:13px 22px;border-radius:12px;background:#0a2459;color:#ffffff;font:700 15px Arial,sans-serif;text-decoration:none">Daxil ol</a>
      <p style="margin:12px 0 0;font-size:13px;color:#5a6480">${login.leader ? 'Komanda lideri kimi siz komanda panelində bütün üzvləri görürsünüz.' : 'Kabinetdə biletinizi və qeydiyyat məlumatlarınızı görə bilərsiniz.'} Şifrəni heç kimlə paylaşmayın.</p>
    </td></tr></table>
  </td></tr>` : ''}
  ${teamBlock}
  <tr><td style="padding:24px 32px">
    <p style="margin:0 0 10px;font:700 13px Arial,sans-serif;letter-spacing:2px;color:#5a6480">NÖVBƏTİ ADDIMLAR</p>
    <p style="margin:0 0 16px;font:15px/1.65 Arial,sans-serif;color:#1c2540">Proqram, məkan və təlimçilər haqqında ətraflı məlumat tezliklə e-poçtla göndəriləcək. O vaxta qədər yarış qaydaları ilə tanış olun.</p>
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
    `Giriş biletiniz: №${pad(person.ticket_no)}${person.ticket_code ? `, kod ${person.ticket_code}` : ''} (bu məktuba əlavə olunub). Girişdə göstərin.`,
    ...(login ? ['', login.leader ? 'Komanda panelinə giriş:' : 'Şəxsi kabinetə giriş:', `  E-poçt: ${login.email}`, `  Şifrə: ${login.password}`, `  Giriş səhifəsi: ${login.url}`, 'Şifrəni heç kimlə paylaşmayın.'] : []),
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

// sent to a team member whom the team leader replaced: their ticket no longer lets them in
export function cancelledEmail({ registration, name, ticketNo }) {
  const subject = `Biletiniz ləğv edildi · STEAM Innovation Bootcamp ${config.eventYear}`;
  const text = [
    `Salam, ${name},`,
    '',
    `“${registration.team_name}” komandasının lideri komanda heyətini dəyişdi və siz artıq komandanın üzvü deyilsiniz.`,
    `Buna görə №${pad(ticketNo)} nömrəli biletiniz ləğv edildi və girişdə qəbul olunmayacaq.`,
    '',
    `Səhv olduğunu düşünürsünüzsə, ${config.contactNotifyTo} ünvanına yazın.`,
    '',
    'Hörmətlə,',
    'STEAM Innovation Bootcamp təşkilat komandası',
  ].join('\n');
  const html = `<div style="max-width:560px;margin:0 auto;font:16px/1.65 Arial,sans-serif;color:#1c2540;padding:24px">
    <h2 style="color:#0a2459;margin:0 0 16px">Biletiniz ləğv edildi</h2>
    <p>Salam, <b>${esc(name)}</b>,</p>
    <p><b>“${esc(registration.team_name)}”</b> komandasının lideri komanda heyətini dəyişdi və siz artıq komandanın üzvü deyilsiniz.</p>
    <p>Buna görə <b>№${pad(ticketNo)}</b> nömrəli biletiniz ləğv edildi və girişdə qəbul olunmayacaq.</p>
    <p>Səhv olduğunu düşünürsünüzsə, <a href="mailto:${esc(config.contactNotifyTo)}" style="color:#1565d8">${esc(config.contactNotifyTo)}</a> ünvanına yazın.</p>
    <p>Hörmətlə,<br><b style="color:#0a2459">STEAM Innovation Bootcamp təşkilat komandası</b></p></div>`;
  return { subject, html, text };
}
