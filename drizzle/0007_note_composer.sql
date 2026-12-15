ALTER TABLE notes ADD COLUMN reply_policy TEXT NOT NULL DEFAULT 'everyone' CHECK(reply_policy IN ('everyone', 'author'));
--> statement-breakpoint
ALTER TABLE notes ADD COLUMN photo_key TEXT;
--> statement-breakpoint
ALTER TABLE notes ADD COLUMN photo_alt TEXT;
--> statement-breakpoint
CREATE TABLE note_bookmarks (
  note_id TEXT NOT NULL REFERENCES notes(id),
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (note_id, user_id)
);
--> statement-breakpoint
CREATE INDEX note_bookmarks_user ON note_bookmarks(user_id, created_at DESC, note_id);
