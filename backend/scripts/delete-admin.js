// Remove an admin account (it is logged out everywhere):
//   npm run delete-admin -- <username>
import readline from 'node:readline';
import { initDb, query, shutdownDb } from '../src/db.js';

const username = process.argv[2]?.trim().toLowerCase();
if (!username) {
  console.log('Usage: npm run delete-admin -- <username>');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  const busy = await fetch(`http://localhost:${process.env.PORT || 3000}/api/stats`).then(() => true, () => false);
  if (busy) { console.log('Stop the server first (Ctrl+C in its window), then run this again.'); process.exit(1); }
}

await initDb();
const { rows } = await query('SELECT username FROM admins ORDER BY username');
if (!rows.some((r) => r.username === username)) {
  console.log(`No admin called "${username}". Admins now: ${rows.map((r) => r.username).join(', ') || 'none'}`);
} else if (rows.length === 1) {
  console.log(`"${username}" is the only admin. Create another one first, or nobody could log in.`);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((resolve) => rl.question(`Type "${username}" again to delete it: `, (a) => { rl.close(); resolve(a); }));
  if (answer.trim().toLowerCase() === username) {
    await query('DELETE FROM admins WHERE username = $1', [username]);
    await query("INSERT INTO audit_log (action, detail) VALUES ('admin_deleted', $1)", [`${username} (from the command line)`]);
    console.log(`Deleted "${username}". Admins now: ${rows.filter((r) => r.username !== username).map((r) => r.username).join(', ')}`);
  } else console.log('Not deleted.');
}
await shutdownDb();
process.exit(0);
