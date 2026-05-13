-- Custom storefront hostname per tenant (DNS points to the same deployment as the platform).
ALTER TABLE "Tenant" ADD COLUMN "customDomain" TEXT;

CREATE UNIQUE INDEX "Tenant_customDomain_key" ON "Tenant"("customDomain");
