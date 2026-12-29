import 'dotenv/config';

const num = (v, d) => (v === undefined || v === '' ? d : Number(v));

export const config = {
  port: num(process.env.PORT, 3000),
  publicUrl: (process.env.PUBLIC_URL || 'http://localhost:3000').replace(/\/$/, ''),
  databaseUrl: process.env.DATABASE_URL || '',
  priceSolo: num(process.env.PRICE_SOLO_AZN, 200),
  priceTeam: num(process.env.PRICE_TEAM_AZN, 500),
  maxStudents: num(process.env.MAX_STUDENTS, 100),
  maxTeams: num(process.env.MAX_TEAMS, 20),
  pendingMinutes: num(process.env.PENDING_MINUTES, 30),
  deadline: process.env.REGISTRATION_DEADLINE || '',
  paymentProvider: process.env.PAYMENT_PROVIDER || 'mock',
  mailMode: process.env.MAIL_MODE || 'outbox',
  mailFrom: process.env.MAIL_FROM || 'STEAM Innovation Bootcamp <bootcamp@edu.az>',
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: num(process.env.SMTP_PORT, 465),
    user: process.env.SMTP_USER || '',
    pass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''), // Gmail shows app passwords with spaces
  },
  contactNotifyTo: process.env.CONTACT_NOTIFY_TO || 'bootcamp@edu.az',
  // ADMIN_2FA=off: admin login with username + password only (no 6-digit code)
  admin2fa: (process.env.ADMIN_2FA || 'on').toLowerCase() !== 'off',
  sessionHours: num(process.env.SESSION_HOURS, 8),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  eventDates: process.env.EVENT_DATES || 'Tarix tezliklə elan olunacaq',
  eventPlace: process.env.EVENT_PLACE || 'Bakı',
  eventYear: process.env.EVENT_YEAR || '2027',
  teamMin: 3,
  teamMax: 6,
};
