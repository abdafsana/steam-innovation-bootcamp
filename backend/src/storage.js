// Where uploaded ID photos live: a private folder (default) or the database (FILE_STORAGE=db).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from './db.js';

const inDb = (process.env.FILE_STORAGE || 'disk') === 'db';
const dir = process.env.UPLOADS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
if (!inDb) fs.mkdirSync(dir, { recursive: true });

export async function saveFile(name, buf) {
  if (inDb) await query('INSERT INTO stored_files (name, data) VALUES ($1, $2)', [name, buf]);
  else fs.writeFileSync(path.join(dir, name), buf, { mode: 0o600 });
}
export async function removeFile(name) {
  if (inDb) await query('DELETE FROM stored_files WHERE name = $1', [name]);
  else fs.rmSync(path.join(dir, name), { force: true });
}
export async function readFile(name) {
  if (inDb) {
    const { rows } = await query('SELECT data FROM stored_files WHERE name = $1', [name]);
    return rows[0] ? Buffer.from(rows[0].data) : null;
  }
  const p = path.join(dir, name);
  return fs.existsSync(p) ? fs.readFileSync(p) : null;
}
