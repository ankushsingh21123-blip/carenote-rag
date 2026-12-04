import test from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../lib/db.js';
import { ask, recent, stats } from '../lib/service.js';

async function fresh() { const db = createDb(); await db.seed(); return db; }

test('schema seeds eight documents', async () => {
  const db = await fresh();
  const { rows } = await db.pool.query('SELECT COUNT(*) AS n FROM documents');
  assert.equal(Number(rows[0].n), 8);
});
test('ask returns an answer with sources and logs it', async () => {
  const db = await fresh();
  const r = await ask(db, 'Can I reschedule my appointment?');
  assert.equal(r.answered, true);
  assert.match(r.answer, /24 hours/);
  assert.equal(r.sources[0].title, 'Appointment rescheduling');
  assert.equal((await stats(db)).total, 1);
});
test('unanswerable question is logged as unanswered', async () => {
  const db = await fresh();
  const r = await ask(db, 'what is the capital of mars');
  assert.equal(r.answered, false);
  const s = await stats(db);
  assert.deepEqual(s, { total: 1, answered: 0, unanswered: 1 });
});
test('rejects too short and too long questions', async () => {
  const db = await fresh();
  await assert.rejects(ask(db, 'hi'), (e) => e.status === 400);
  await assert.rejects(ask(db, 'x'.repeat(301)), (e) => e.status === 400);
  assert.equal((await stats(db)).total, 0);
});
test('recent lists newest first with the source title joined', async () => {
  const db = await fresh();
  await ask(db, 'how do I get a vaccination certificate');
  await ask(db, 'fasting blood glucose preparation');
  const r = await recent(db, 5);
  assert.equal(r.length, 2);
  assert.equal(r[0].source, 'Fasting before blood tests');
  assert.equal(r[1].source, 'Vaccination records');
});
test('SQL injection text is stored as data, tables survive', async () => {
  const db = await fresh();
  await ask(db, "'); DROP TABLE documents; --");
  const { rows } = await db.pool.query('SELECT COUNT(*) AS n FROM documents');
  assert.equal(Number(rows[0].n), 8);
});
