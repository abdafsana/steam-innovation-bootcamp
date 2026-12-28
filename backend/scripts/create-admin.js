// Create an admin account:  npm run create-admin -- <username> <owner|viewer>
// Asks for the password (not shown on screen), then prints the 2-step setup key
// to add to an authenticator app (Google Authenticator, Microsoft Authenticator, Authy...).
import readline from 'node:readline';
import { initDb, query, shutdownDb } from '../src/db.js';
import { hashPassword, checkPasswordStrength, newTotpSecret, totpUri, encrypt } from '../src/security.js';

const [username, role = 'viewer'] = process.argv.slice(2);
if (!username || !/^[a-z0-9._-]{3,32}$/.test(username) || !['owner', 'viewer'].includes(role)) {
  console.log('Usage: npm run create-admin -- <username> <owner|viewer>');
  process.exit(1);
}

// reads a password key by key without showing it (works in Command Prompt and PowerShell)
function askHidden(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin });
      rl.once('line', (l) => { rl.close(); resolve(l); });
      return;
    }
    let value = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData);
          process.stdout.write('\n');
          return resolve(value);
        }
        if (ch === '\u0003') { process.stdout.write('\n'); process.exit(1); } // Ctrl+C
        if (ch === '\u0008' || ch === '\u007f') { value = value.slice(0, -1); continue; } // Backspace
        if (ch >= ' ') value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  password = await askHidden('Password: ');
  if (password !== await askHidden('Repeat password: ')) { console.log('Passwords do not match.'); process.exit(1); }
}
const weak = checkPasswordStrength(password);
if (weak) { console.log(weak); process.exit(1); }

// the built-in database can be opened by only one program at a time
if (!process.env.DATABASE_URL) {
  const busy = await fetch(`http://localhost:${process.env.PORT || 3000}/api/stats`).then(() => true, () => false);
  if (busy) { console.log('Stop the server first (Ctrl+C in its window), then run this again.'); process.exit(1); }
}

await initDb();
const secret = newTotpSecret();
try {
  await query('INSERT INTO admins (username, password_hash, totp_secret, role) VALUES ($1, $2, $3, $4)',
    [username.toLowerCase(), hashPassword(password), encrypt(secret), role]);
} catch (e) {
  console.log(e.code === '23505' ? 'That username already exists.' : e.message);
  await shutdownDb();
  process.exit(1);
}
console.log(`\nAdmin "${username}" (${role}) created.`);
console.log('\nAdd this to your authenticator app ("Enter a setup key"):');
console.log(`  Account: STEAM Bootcamp:${username}`);
console.log(`  Key:     ${secret}`);
console.log(`  (or open this link on the phone: ${totpUri(secret, username)})`);
console.log('\nThe key is shown only once. Keep it private.');
await shutdownDb();
process.exit(0);
