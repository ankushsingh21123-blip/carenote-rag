// Small retrieval engine: tokenise, weight terms with TF-IDF, rank by cosine similarity.
const STOP = new Set('a an and are as at be by can do for from how i in is it me my of on or the to we what when where which who with you your'.split(' '));

export function tokenize(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((w) => w && !STOP.has(w)).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));
}

export function buildIndex(docs) {
  const toks = docs.map((d) => tokenize(`${d.title} ${d.title} ${d.body}`));
  const df = new Map();
  toks.forEach((t) => new Set(t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const n = docs.length;
  const idf = (w) => Math.log(1 + n / (df.get(w) || 1));
  const vec = (tokens) => {
    const tf = new Map();
    tokens.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
    const v = new Map();
    tf.forEach((c, w) => { if (df.has(w)) v.set(w, c * idf(w)); });
    return v;
  };
  const norm = (v) => Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0));
  const dvecs = toks.map(vec);
  const dnorms = dvecs.map(norm);
  return { docs, search(query, k = 3) {
    const q = vec(tokenize(query));
    const qn = norm(q);
    if (!qn) return [];
    return docs.map((d, i) => {
      let dot = 0;
      q.forEach((x, w) => { dot += x * (dvecs[i].get(w) || 0); });
      return { doc: d, score: dnorms[i] ? dot / (qn * dnorms[i]) : 0 };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
  } };
}

// Extractive answer: the sentence of the best document that shares most terms with the question.
export function extractAnswer(question, hit) {
  const qt = new Set(tokenize(question));
  const sentences = hit.doc.body.split(/(?<=[.!?])\s+/);
  let best = sentences[0], bestN = -1;
  for (const s of sentences) {
    const n = tokenize(s).filter((w) => qt.has(w)).length;
    if (n > bestN) { best = s; bestN = n; }
  }
  return best;
}

export const MIN_SCORE = 0.12;
