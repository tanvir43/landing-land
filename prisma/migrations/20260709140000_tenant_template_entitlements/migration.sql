-- CreateTable
CREATE TABLE "TenantTemplateEntitlement" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenantTemplateEntitlement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TenantTemplateEntitlement_tenantId_idx" ON "TenantTemplateEntitlement"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "TenantTemplateEntitlement_tenantId_templateId_key" ON "TenantTemplateEntitlement"("tenantId", "templateId");

-- AddForeignKey
ALTER TABLE "TenantTemplateEntitlement" ADD CONSTRAINT "TenantTemplateEntitlement_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
