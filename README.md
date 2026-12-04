# CareNote RAG

Small full-stack demo for a healthcare Q&A tool: React frontend, Node API (Vercel functions), PostgreSQL SQL, and a retrieval step that finds the best reference note and quotes the matching sentence with its source.

- **Frontend:** React + Vite (`src/`).
- **Backend:** `api/ask.js` (POST a question) and `api/log.js` (recent questions and counts).
- **Database:** `lib/schema.sql` is plain PostgreSQL (two tables, a foreign key, a default timestamp). It runs in-process on `pg-mem`, so the demo needs no database server or key. Serverless instances start empty and reseed, so the query log resets on restart. Point `lib/db.js` at a real Postgres pool to persist it.
- **Retrieval:** `lib/rag.js` is TF-IDF with cosine ranking and an extractive answer. There is no LLM call and no embedding model, so it does not generate text. It is the retrieval half of a RAG pipeline.
- **Data:** eight synthetic clinic notes written for this demo. No real patient data. Not medical advice.
- **Built with AI assistance.** Review before reuse.

```
npm install
npm test      # 16 tests: retrieval, SQL service, API handlers
npm run dev
```
