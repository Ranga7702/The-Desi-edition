ALTER TABLE analytics_views ADD COLUMN recorded_at INTEGER;
--> statement-breakpoint
CREATE INDEX analytics_views_filtered_day ON analytics_views (day, country_code, visitor_id, path)
  WHERE recorded_at IS NOT NULL;
