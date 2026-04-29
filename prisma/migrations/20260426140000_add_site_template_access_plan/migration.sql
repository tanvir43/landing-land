-- Platform-wide overrides for landing template tier (per category / per template).
ALTER TABLE "SiteSettings" ADD COLUMN IF NOT EXISTS "templateAccessPlan" JSONB NOT NULL DEFAULT '{}';
