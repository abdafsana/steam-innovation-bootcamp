import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { initDb, shutdownDb } from './db.js';
import { studentPages } from './student-page.js';
import { backfillTicketCodes } from './ticket-mail.js';
import { router as registrations, backfillTicketNumbers } from './registrations.js';
import { router as contact } from './contact.js';
import { router as admin } from './admin.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.join(here, '..', '..'); // the frontend lives one folder above backend/

await initDb();
await backfillTicketNumbers();
await backfillTicketCodes();

const app = express();
app.disable('x-powered-by');
// visitor IPs for rate limits: behind Render/another host's proxy set TRUST_PROXY=1
app.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : 'loopback');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
      'img-src': ["'self'", 'data:', 'blob:'],
      'connect-src': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"],
    },
  },
  strictTransportSecurity: config.cookieSecure,
}));

// limits for the public forms
const formLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { status: 'rate_limited' },
});
app.use(['/api/register', '/api/contact'], formLimiter);

app.use(studentPages);
app.use(registrations);
app.use(contact);
app.use(admin);

// the frontend files; the backend folder itself and hidden files are never served
app.use((req, res, next) => (/^\/(backend|node_modules)(\/|$)/i.test(req.path) ? res.status(404).end() : next()));
app.use(express.static(siteRoot, { dotfiles: 'deny', index: 'index.html' }));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ status: 'invalid', errors: { form: 'e.size' } });
  if (err?.name === 'MulterError') return res.status(400).json({ status: 'invalid', errors: { form: 'upload' } });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const server = app.listen(config.port, () => console.log(`STEAM backend running: ${config.publicUrl}`));

// Ctrl+C or a stop signal: finish open requests, close the database, then exit
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  console.log('Stopping server safely...');
  server.close();
  await shutdownDb().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
