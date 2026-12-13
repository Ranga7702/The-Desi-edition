ALTER TABLE analytics_views ADD COLUMN country_code TEXT;
--> statement-breakpoint
ALTER TABLE analytics_views ADD COLUMN region_code TEXT;
--> statement-breakpoint
ALTER TABLE analytics_views ADD COLUMN city TEXT;
--> statement-breakpoint
CREATE INDEX analytics_views_day_location ON analytics_views (day, country_code, region_code, city, visitor_id);
