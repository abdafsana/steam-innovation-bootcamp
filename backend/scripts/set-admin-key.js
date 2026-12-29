// Put an existing authenticator key back on an admin account (and unlock it):
//   npm run set-admin-key -- <username>
// Paste the key that create-admin printed. Spaces are ignored.
import readline from 'node:readline';
import { initDb, query, shutdownDb } from '../src/db.js';
import { encrypt } from '../src/security.js';

const [username] = process.argv.slice(2);
if (!username) {
  console.log('Usage: npm run set-admin-key -- <username>');
  process.exit(1);
}

// the built-in database can be opened by only one program at a time
if (!process.env.DATABASE_URL) {
  const busy = await fetch(`http://localhost:${process.env.PORT || 3000}/api/stats`).then(() => true, () => false);
  if (busy) { console.log('Stop the server first (Ctrl+C in its window), then run this again.'); process.exit(1); }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const key = await new Promise((resolve) => rl.question('Paste the key: ', (a) => { rl.close(); resolve(a); }));
const clean = key.replace(/\s+/g, '').toUpperCase();
if (!/^[A-Z2-7]{32}$/.test(clean)) {
  console.log('That does not look like the key: it should be 32 characters, letters A-Z and digits 2-7.');
  process.exit(1);
}

await initDb();
const r = await query(
  'UPDATE admins SET totp_secret = $2, failed_attempts = 0, locked_until = NULL, last_totp_step = 0 WHERE username = $1',
  [username.toLowerCase(), encrypt(clean)]);
await shutdownDb();
console.log((r.affectedRows ?? r.rowCount) ? `Key saved and account "${username}" unlocked.` : `No admin called "${username}".`);
process.exit(0);
