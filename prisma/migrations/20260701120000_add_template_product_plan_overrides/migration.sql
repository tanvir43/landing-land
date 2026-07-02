-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "templateProductPlanOverrides" JSONB NOT NULL DEFAULT '{}';
