CREATE TABLE note_profiles (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES note_profiles(user_id),
  story_id TEXT,
  parent_id TEXT REFERENCES notes(id),
  quoted_id TEXT REFERENCES notes(id),
  body TEXT NOT NULL,
  scope TEXT CHECK(scope IN ('village', 'city', 'state', 'national', 'international')),
  area TEXT,
  created_at INTEGER NOT NULL,
  deleted_at INTEGER
);
--> statement-breakpoint
CREATE INDEX notes_story_created ON notes(story_id, created_at DESC, id DESC) WHERE parent_id IS NULL AND deleted_at IS NULL;
--> statement-breakpoint
CREATE INDEX notes_parent_created ON notes(parent_id, created_at DESC, id DESC) WHERE deleted_at IS NULL;
--> statement-breakpoint
CREATE INDEX notes_author_created ON notes(author_id, created_at DESC);
--> statement-breakpoint
CREATE TABLE note_reactions (
  note_id TEXT NOT NULL REFERENCES notes(id),
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('like', 'repost')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (note_id, user_id, kind)
);
--> statement-breakpoint
CREATE INDEX note_reactions_by_kind ON note_reactions(note_id, kind, created_at DESC);
--> statement-breakpoint
CREATE TABLE note_reports (
  note_id TEXT NOT NULL REFERENCES notes(id),
  user_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK(reason IN ('spam', 'harassment', 'private-info', 'other')),
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER,
  PRIMARY KEY (note_id, user_id)
);
--> statement-breakpoint
CREATE INDEX note_reports_pending ON note_reports(note_id) WHERE reviewed_at IS NULL;
