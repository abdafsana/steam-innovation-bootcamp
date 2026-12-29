// One small wrapper so the same code runs on the built-in local database (PGlite)
// and on a real PostgreSQL server (Neon / company server) when DATABASE_URL is set.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';

const here = path.dirname(fileURLToPath(import.meta.url));
let impl;
let closeDb = async () => {};

// close the database cleanly before the program exits, so its files are never left half-written
export const shutdownDb = () => closeDb();

export async function initDb() {
  if (config.databaseUrl) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
    impl = {
      query: (sql, params) => pool.query(sql, params),
      async tx(fn) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const result = await fn({ query: (s, p) => client.query(s, p) });
          await client.query('COMMIT');
          return result;
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
      },
      exec: (sql) => pool.query(sql),
    };
    closeDb = () => pool.end();
    console.log('Database: PostgreSQL (DATABASE_URL)');
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.LOCAL_DB_DIR || path.join(here, '..', 'data', 'db');
    fs.mkdirSync(dir, { recursive: true });
    const db = new PGlite(dir);
    closeDb = () => db.close();
    impl = {
      query: (sql, params) => db.query(sql, params),
      tx: (fn) => db.transaction((tx) => fn({ query: (s, p) => tx.query(s, p) })),
      exec: (sql) => db.exec(sql),
    };
    console.log('Database: local (backend/data/db)');
  }
  await impl.exec(fs.readFileSync(path.join(here, 'schema.sql'), 'utf8'));
}

export const query = (sql, params = []) => impl.query(sql, params);
export const tx = (fn) => impl.tx(fn);
