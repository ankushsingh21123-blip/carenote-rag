import { getDb } from '../lib/db.js';
import { recent, stats } from '../lib/service.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    res.status(200).json({ stats: await stats(db), recent: await recent(db, 10) });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
}
