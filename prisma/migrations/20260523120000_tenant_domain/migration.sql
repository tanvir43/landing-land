-- CreateEnum
CREATE TYPE "TenantDomainStatus" AS ENUM ('pending', 'active', 'failed', 'removed');

-- CreateTable
CREATE TABLE "TenantDomain" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "hostname" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "status" "TenantDomainStatus" NOT NULL DEFAULT 'pending',
    "verificationMethod" TEXT NOT NULL DEFAULT 'cname',
    "verificationToken" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "sslStatus" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenantDomain_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TenantDomain_hostname_key" ON "TenantDomain"("hostname");

CREATE INDEX "TenantDomain_tenantId_idx" ON "TenantDomain"("tenantId");

CREATE INDEX "TenantDomain_status_idx" ON "TenantDomain"("status");

CREATE INDEX "TenantDomain_tenantId_status_idx" ON "TenantDomain"("tenantId", "status");

-- At most one active primary domain per tenant
CREATE UNIQUE INDEX "TenantDomain_one_primary_active_per_tenant_idx"
ON "TenantDomain"("tenantId")
WHERE "isPrimary" = true AND "status" = 'active';

ALTER TABLE "TenantDomain" ADD CONSTRAINT "TenantDomain_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill legacy `Tenant.customDomain` rows as active primary domains
INSERT INTO "TenantDomain" (
    "id",
    "tenantId",
    "hostname",
    "isPrimary",
    "status",
    "verificationMethod",
    "verifiedAt",
    "sslStatus",
    "createdAt",
    "updatedAt"
)
SELECT
    'td_' || substr(md5("id" || ':' || "customDomain"), 1, 22),
    "id",
    lower(trim("customDomain")),
    true,
    'active'::"TenantDomainStatus",
    'manual',
    CURRENT_TIMESTAMP,
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Tenant"
WHERE "customDomain" IS NOT NULL
  AND trim("customDomain") <> ''
ON CONFLICT ("hostname") DO NOTHING;
