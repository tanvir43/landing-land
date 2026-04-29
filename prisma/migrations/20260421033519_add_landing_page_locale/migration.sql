-- AlterTable
ALTER TABLE "LandingPage" ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'en';

-- Backfill locale for pages created from Bangla-first templates so existing
-- data reflects the copy currently stored in `blocks`.
UPDATE "LandingPage"
SET "locale" = 'bn'
WHERE "templateId" IN ('bd-food-emerald', 'food-spice-market');
