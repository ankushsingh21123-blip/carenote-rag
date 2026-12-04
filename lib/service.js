import { buildIndex, extractAnswer, MIN_SCORE } from './rag.js';

export async function ask(db, question) {
  const q = String(question || '').trim();
  if (q.length < 3 || q.length > 300) {
    const e = new Error('Question must be 3 to 300 characters.');
    e.status = 400;
    throw e;
  }
  const { rows } = await db.pool.query('SELECT id, title, topic, body FROM documents ORDER BY id');
  const index = buildIndex(rows);
  const hits = index.search(q, 3);
  const top = hits[0];
  const answered = !!top && top.score >= MIN_SCORE;
  await db.pool.query(
    'INSERT INTO query_log (question, top_doc_id, score, answered) VALUES ($1, $2, $3, $4)',
    [q, top ? top.doc.id : null, top ? Number(top.score.toFixed(4)) : 0, answered],
  );
  return {
    answered,
    answer: answered ? extractAnswer(q, top) : 'No matching note found. Please ask the front desk.',
    sources: hits.map((h) => ({ id: h.doc.id, title: h.doc.title, topic: h.doc.topic, score: Number(h.score.toFixed(3)) })),
  };
}

export async function recent(db, limit = 10) {
  const { rows } = await db.pool.query(
    `SELECT l.id, l.question, l.answered, l.score, d.title AS source
       FROM query_log l LEFT JOIN documents d ON d.id = l.top_doc_id
      ORDER BY l.id DESC LIMIT ${Math.max(1, Math.min(50, Number(limit) || 10))}`,
  );
  return rows;
}

export async function stats(db) {
  const { rows } = await db.pool.query(
    'SELECT COUNT(*) AS total, SUM(CASE WHEN answered THEN 1 ELSE 0 END) AS answered FROM query_log',
  );
  const total = Number(rows[0].total);
  const answered = Number(rows[0].answered || 0);
  return { total, answered, unanswered: total - answered };
}
