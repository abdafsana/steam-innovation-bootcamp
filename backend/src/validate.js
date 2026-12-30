// Server-side checks. They repeat the form's rules, because anything sent to
// the server can be faked: the browser's checks are only for convenience.
import { config } from './config.js';

const COUNTRIES = new Set(['AZ', 'TR', 'GE', 'RU', 'UA', 'KZ', 'UZ', 'OTHER']);
const NAME_RE = /^\p{L}[\p{L}'’\-.]*(\s+\p{L}[\p{L}'’\-.]*){2,}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIN_RE = /^[A-Z0-9]{7}$/;

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function parseDate(v) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v);
  if (!m) return null;
  const d = +m[1], mo = +m[2], y = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  if (y < 1990 || dt > new Date()) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

// same age limit as the registration form (auth-bootstrap/js/forms.js)
const MIN_AGE = 14, MAX_AGE = 19;
function ageOf(iso) {
  const [y, m, d] = iso.split('-').map(Number), n = new Date();
  let a = n.getFullYear() - y;
  if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) a--;
  return a;
}

// one person's details, the same rules as in the registration form
export function validateMember(m) {
  const e = {};
  const out = {
    name: str(m?.name, 120),
    gender: m?.gender === 'F' || m?.gender === 'M' ? m.gender : '',
    dob: parseDate(str(m?.dob, 10)),
    cit: COUNTRIES.has(m?.cit) ? m.cit : '',
    fin: str(m?.fin, 7).toUpperCase(),
    email: str(m?.email, 160).toLowerCase(),
    school: str(m?.school, 160),
    grade: [9, 10, 11, 12].includes(Number(m?.grade)) ? Number(m.grade) : 0,
  };
  if (!NAME_RE.test(out.name)) e.name = out.name ? 'e.name' : 'e.req';
  if (!out.gender) e.gender = 'e.req';
  if (!out.dob) e.dob = 'e.dob';
  else { const a = ageOf(out.dob); if (a < MIN_AGE || a > MAX_AGE) e.dob = 'e.age'; }
  if (!out.cit) e.cit = 'e.req';
  if (!FIN_RE.test(out.fin)) e.fin = 'e.fin';
  if (!EMAIL_RE.test(out.email)) e.email = 'e.email';
  if (!out.school) e.school = 'e.req';
  if (!out.grade) e.grade = 'e.req';
  return { out, e };
}

export const validEmail = (v) => EMAIL_RE.test(v);
export { COUNTRIES };

export function validateRegistration(body) {
  const errors = {};
  const kind = body?.kind === 'team' ? 'team' : body?.kind === 'solo' ? 'solo' : null;
  if (!kind) return { errors: { form: 'kind' } };

  const teamName = kind === 'team' ? str(body.team, 60) : null;
  if (kind === 'team' && !teamName) errors.team = 'e.req';

  const raw = Array.isArray(body.members) ? body.members : [];
  const min = kind === 'solo' ? 1 : config.teamMin;
  const max = kind === 'solo' ? 1 : config.teamMax;
  if (raw.length < min || raw.length > max) return { errors: { form: 'members' } };

  const seenFin = new Set();
  const seenMail = new Set();
  const members = raw.map((m, i) => {
    const e = {};
    const out = {
      name: str(m?.name, 120),
      gender: m?.gender === 'F' || m?.gender === 'M' ? m.gender : '',
      dob: parseDate(str(m?.dob, 10)),
      cit: COUNTRIES.has(m?.cit) ? m.cit : '',
      fin: str(m?.fin, 7).toUpperCase(),
      email: str(m?.email, 160).toLowerCase(),
      school: str(m?.school, 160),
      grade: [9, 10, 11, 12].includes(Number(m?.grade)) ? Number(m.grade) : 0,
    };
    if (!NAME_RE.test(out.name)) e.name = out.name ? 'e.name' : 'e.req';
    if (!out.gender) e.gender = 'e.req';
    if (!out.dob) e.dob = 'e.dob';
    else { const a = ageOf(out.dob); if (a < MIN_AGE || a > MAX_AGE) e.dob = 'e.age'; }
    if (!out.cit) e.cit = 'e.req';
    if (!FIN_RE.test(out.fin)) e.fin = 'e.fin';
    else if (seenFin.has(out.fin)) e.fin = 'e.dupfin';
    if (!EMAIL_RE.test(out.email)) e.email = 'e.email';
    else if (seenMail.has(out.email)) e.email = 'e.dupmail';
    if (!out.school) e.school = 'e.req';
    if (!out.grade) e.grade = 'e.req';
    seenFin.add(out.fin);
    seenMail.add(out.email);
    if (Object.keys(e).length) errors[i] = e;
    return out;
  });

  return { errors: Object.keys(errors).length ? errors : null, kind, teamName, members };
}

const TOPICS = new Set(['Qeydiyyat', 'Ödəniş', 'Proqram', 'İnfosessiya', 'Tərəfdaşlıq', 'Digər',
  'Registration', 'Payment', 'Program', 'Info session', 'Partnership', 'Other']);

export function validateContact(body) {
  const out = {
    name: str(body?.name, 100),
    email: str(body?.email, 160).toLowerCase(),
    topic: str(body?.topic, 40),
    message: str(body?.message, 1000),
  };
  const errors = {};
  if (out.name.length < 2) errors.name = 'e.req';
  if (!EMAIL_RE.test(out.email)) errors.email = 'e.email';
  if (!TOPICS.has(out.topic)) errors.topic = 'e.req';
  if (out.message.length < 10) errors.message = 'e.req';
  return { errors: Object.keys(errors).length ? errors : null, data: out };
}

// Only real PNG / JPEG files: check the first bytes, not the name the browser sent.
export function imageType(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  return null;
}
