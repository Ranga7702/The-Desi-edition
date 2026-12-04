CREATE TABLE news_publication_attempts (
  run_hour INTEGER NOT NULL,
  task TEXT NOT NULL CHECK (task IN ('primary', 'recovery')),
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  PRIMARY KEY (run_hour, task)
);
