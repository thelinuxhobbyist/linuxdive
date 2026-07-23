-- Optional long-form body: when set, resource opens an internal details page.
-- url may be empty when the resource content is provided on LinuxDive itself.

ALTER TABLE resources ADD COLUMN slug TEXT;
ALTER TABLE resources ADD COLUMN body TEXT NOT NULL DEFAULT '';

-- Backfill unique slugs from ids (admin/seed can set human-readable slugs later).
UPDATE resources SET slug = id WHERE slug IS NULL OR slug = '';

CREATE UNIQUE INDEX IF NOT EXISTS resources_slug_idx ON resources(slug);
