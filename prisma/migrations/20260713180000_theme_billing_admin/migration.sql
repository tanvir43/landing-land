-- AlterTable
ALTER TABLE "TenantTemplateEntitlement" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "TenantTemplateEntitlement_isActive_idx" ON "TenantTemplateEntitlement"("isActive");

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "themeBillingCopy" JSONB NOT NULL DEFAULT '{}';
