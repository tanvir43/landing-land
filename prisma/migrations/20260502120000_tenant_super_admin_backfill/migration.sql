-- Per-tenant landing admins: promote oldest tenant_admin to tenant_super_admin (one per tenant).
-- Idempotent for tenants with no tenant_admin rows (e.g. already migrated).
WITH ranked AS (
  SELECT id,
         ROW_NUMBER() OVER (PARTITION BY "tenantId" ORDER BY "createdAt" ASC) AS rn
  FROM "AdminUser"
  WHERE "tenantId" IS NOT NULL
    AND role = 'tenant_admin'
)
UPDATE "AdminUser" u
SET role = 'tenant_super_admin', "updatedAt" = NOW()
FROM ranked r
WHERE u.id = r.id AND r.rn = 1;
