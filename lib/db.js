// PostgreSQL SQL (schema.sql is plain Postgres) executed by pg-mem, an in-process Postgres emulator.
// Serverless instances start empty and reseed, so the query log lasts as long as the instance does.
import { newDb } from 'pg-mem';
import { readFileSync } from 'node:fs';
import { DOCS } from './docs.js';

const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

export function createDb() {
  const mem = newDb();
  mem.public.none(schema);
  const { Pool } = mem.adapters.createPg();
  const pool = new Pool();
  return { pool, async seed() {
    for (const d of DOCS) {
      await pool.query('INSERT INTO documents (title, topic, body) VALUES ($1, $2, $3)', [d.title, d.topic, d.body]);
    }
  } };
}

let shared;
export async function getDb() {
  if (!shared) {
    const db = createDb();
    await db.seed();
    shared = { ...db, index: null };
  }
  return shared;
}
