import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const EXAMPLES = ['Do I need to fast before a blood test?', 'Can I reschedule my appointment?', 'How do I request a medicine refill?'];

function App() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState({ stats: null, recent: [] });

  const loadLog = () => fetch('/api/log').then((r) => r.json()).then(setLog).catch(() => {});
  useEffect(() => { loadLog(); }, []);

  async function submit(text) {
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: text }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Request failed');
      setRes(data); loadLog();
    } catch (e) { setErr(e.message); setRes(null); }
    setBusy(false);
  }

  return (
    <main>
      <h1>CareNote</h1>
      <p className="sub">Ask a clinic question. Answers are pulled from eight synthetic reference notes and cite their source. Demo data only, not medical advice.</p>
      <form onSubmit={(e) => { e.preventDefault(); submit(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. How long do blood reports take?" aria-label="Question" maxLength={300} />
        <button disabled={busy || q.trim().length < 3}>{busy ? 'Searching' : 'Ask'}</button>
      </form>
      <div className="chips">{EXAMPLES.map((x) => <button key={x} type="button" onClick={() => { setQ(x); submit(x); }}>{x}</button>)}</div>
      {err && <p className="err" role="alert">{err}</p>}
      {res && (
        <section aria-live="polite">
          <h2>{res.answered ? 'Answer' : 'No match'}</h2>
          <p className="answer">{res.answer}</p>
          {res.sources.length > 0 && <ul>{res.sources.map((s) => <li key={s.id}><b>{s.title}</b> <span>{s.topic} · match {s.score}</span></li>)}</ul>}
        </section>
      )}
      <section>
        <h2>Query log {log.stats && <small>{log.stats.total} asked, {log.stats.answered} answered</small>}</h2>
        {log.recent.length === 0 ? <p className="sub">No questions yet.</p> : <ul>{log.recent.map((r) => <li key={r.id}>{r.question} <span>{r.answered ? r.source : 'unanswered'}</span></li>)}</ul>}
        <p className="sub">The log lives in the server instance and resets when it restarts.</p>
      </section>
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
