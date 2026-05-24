/**
 * Strict tenant isolation helpers for Prisma queries and resource checks.
 * Every tenant-owned read/write should scope with `whereTenant(tenantId)`.
 */

export class TenantIsolationError extends Error {
  readonly code = "tenant_isolation" as const;

  constructor(message = "Resource not found for tenant") {
    super(message);
    this.name = "TenantIsolationError";
  }
}

export function whereTenant(tenantId: string): { tenantId: string } {
  if (!tenantId || typeof tenantId !== "string") {
    throw new TenantIsolationError("tenantId is required");
  }
  return { tenantId };
}

export function tenantWhere(tenantId: string): { tenantId: string } {
  return whereTenant(tenantId);
}

type TenantOwned = { tenantId: string | null };

/**
 * Ensures a loaded row belongs to the resolved request tenant.
 * Treats missing rows and cross-tenant rows the same (not found).
 */
export function assertTenantResource(
  resource: TenantOwned | null | undefined,
  tenantId: string,
): asserts resource is TenantOwned & { tenantId: string } {
  if (!resource?.tenantId || resource.tenantId !== tenantId) {
    throw new TenantIsolationError();
  }
}

export function isTenantResource(
  resource: TenantOwned | null | undefined,
  tenantId: string,
): resource is TenantOwned & { tenantId: string } {
  return Boolean(resource?.tenantId && resource.tenantId === tenantId);
}

/** Returns tenantId or throws — for public APIs that require host-based tenant scope. */
export function requireResolvedTenantId(tenantId: string | null): string {
  if (!tenantId) {
    throw new TenantIsolationError("Tenant could not be resolved from host");
  }
  return tenantId;
}
