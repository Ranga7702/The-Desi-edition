CREATE TABLE analytics_views (
  event_id TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  visitor_id TEXT
);
--> statement-breakpoint
CREATE INDEX analytics_views_day_path ON analytics_views (day, path);
--> statement-breakpoint
CREATE INDEX analytics_views_day_visitor ON analytics_views (day, visitor_id);
