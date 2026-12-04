CREATE TABLE documents (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  body TEXT NOT NULL
);
CREATE TABLE query_log (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  top_doc_id INTEGER REFERENCES documents(id),
  score REAL NOT NULL,
  answered BOOLEAN NOT NULL,
  asked_at TIMESTAMP NOT NULL DEFAULT now()
);
