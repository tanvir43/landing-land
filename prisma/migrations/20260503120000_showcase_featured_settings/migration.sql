-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "showcaseTenantSlug" TEXT NOT NULL DEFAULT 'maslama',
ADD COLUMN "showcaseLandingSlug" TEXT NOT NULL DEFAULT 'chocolategur',
ADD COLUMN "showcaseMarketing" JSONB NOT NULL DEFAULT '{}';
