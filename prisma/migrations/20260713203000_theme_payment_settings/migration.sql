-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "themePaymentSettings" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "TenantTemplateEntitlement" ADD COLUMN "paymentMethod" TEXT;
ALTER TABLE "TenantTemplateEntitlement" ADD COLUMN "paymentTrxId" TEXT;
ALTER TABLE "TenantTemplateEntitlement" ADD COLUMN "paymentUpdatedAt" TIMESTAMP(3);
