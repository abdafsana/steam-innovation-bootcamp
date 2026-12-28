// Rename an admin (the password stays the same):
//   npm run rename-admin -- <old-username> <new-username>
import { initDb, query, shutdownDb } from '../src/db.js';

const [from, to] = process.argv.slice(2).map((s) => s?.trim().toLowerCase());
if (!from || !to) {
  console.log('Usage: npm run rename-admin -- <old-username> <new-username>');
  process.exit(1);
}
if (!/^[a-z0-9._-]{3,32}$/.test(to)) {
  console.log('The new username must be 3-32 characters: letters, digits, . _ -');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  const busy = await fetch(`http://localhost:${process.env.PORT || 3000}/api/stats`).then(() => true, () => false);
  if (busy) { console.log('Stop the server first (Ctrl+C in its window), then run this again.'); process.exit(1); }
}

await initDb();
const taken = await query('SELECT 1 FROM admins WHERE username = $1', [to]);
if (taken.rows.length) {
  console.log(`An admin called "${to}" already exists. To keep only "${to}", remove the other one:  npm run delete-admin -- ${from}`);
} else {
  const r = await query('UPDATE admins SET username = $2 WHERE username = $1', [from, to]);
  if (r.affectedRows ?? r.rowCount) {
    await query("INSERT INTO audit_log (action, detail) VALUES ('admin_renamed', $1)", [`${from} -> ${to} (from the command line)`]);
    console.log(`Done: "${from}" is now "${to}". Log in as "${to}" with the same password.`);
  } else console.log(`No admin called "${from}".`);
}
await shutdownDb();
process.exit(0);
