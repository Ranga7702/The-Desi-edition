CREATE TABLE scheduled_news (
  id TEXT PRIMARY KEY NOT NULL,
  category INTEGER NOT NULL CHECK (category BETWEEN 0 AND 3),
  edition_day TEXT NOT NULL,
  run_hour INTEGER,
  published_at INTEGER NOT NULL,
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)),
  dismissed INTEGER NOT NULL DEFAULT 0 CHECK (dismissed IN (0, 1)),
  photo_file TEXT UNIQUE,
  photo_original TEXT UNIQUE,
  article TEXT NOT NULL
);

CREATE INDEX scheduled_news_hour ON scheduled_news (run_hour);
CREATE INDEX scheduled_news_day ON scheduled_news (edition_day, visible);
CREATE INDEX scheduled_news_recent ON scheduled_news (visible, edition_day DESC, published_at DESC, id DESC);
CREATE INDEX scheduled_news_by_category ON scheduled_news (category, visible, edition_day DESC, published_at DESC, id DESC);
