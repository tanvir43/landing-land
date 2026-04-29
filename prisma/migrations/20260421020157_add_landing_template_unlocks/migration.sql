-- AlterTable
ALTER TABLE "LandingPage" ADD COLUMN     "templateId" TEXT;

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "premiumThemesUnlocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "premiumUnlockedAt" TIMESTAMP(3);
