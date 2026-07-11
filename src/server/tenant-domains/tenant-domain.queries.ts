import { prisma } from "@/lib/prisma";
import { canonicalPublicHostname } from "@/lib/custom-domain";
import type { Prisma, TenantDomain, TenantDomainStatus } from "@/generated/prisma/client";
import { normalizeHostnameOrNull } from "@/server/tenant-domains/tenant-domain.normalize";

const ACTIVE_STATUSES: TenantDomainStatus[] = ["active"];

export type TenantDomainLookup = {
  tenantId: string;
  hostname: string;
  domainId: string;
  isPrimary: boolean;
};

/**
 * Resolves an active tenant from a request host for storefront routing.
 * Checks `TenantDomain` (active) first, then legacy `Tenant.customDomain`.
 */
export async function findActiveTenantIdByHostname(
  hostHeader: string | null,
): Promise<string | null> {
  const lookup = await findActiveTenantDomainByHostname(hostHeader);
  return lookup?.tenantId ?? null;
}

export async function findActiveTenantDomainByHostname(
  hostHeader: string | null,
): Promise<TenantDomainLookup | null> {
  const hostname = normalizeHostnameOrNull(hostHeader ?? "");
  if (!hostname) return null;

  const domain = await prisma.tenantDomain.findFirst({
    where: {
      hostname,
      status: { in: ACTIVE_STATUSES },
      tenant: { isActive: true, deletedAt: null },
    },
    select: {
      id: true,
      tenantId: true,
      hostname: true,
      isPrimary: true,
    },
  });
  if (domain) {
    return {
      tenantId: domain.tenantId,
      hostname: domain.hostname,
      domainId: domain.id,
      isPrimary: domain.isPrimary,
    };
  }

  const legacy = await prisma.tenant.findFirst({
    where: { isActive: true, deletedAt: null, customDomain: hostname },
    select: { id: true, customDomain: true },
  });
  if (!legacy?.customDomain) return null;

  return {
    tenantId: legacy.id,
    hostname: legacy.customDomain,
    domainId: "",
    isPrimary: true,
  };
}

export async function getTenantDomainById(
  domainId: string,
  tenantId?: string,
): Promise<TenantDomain | null> {
  return prisma.tenantDomain.findFirst({
    where: {
      id: domainId,
      ...(tenantId ? { tenantId } : {}),
    },
  });
}

export async function getTenantDomainByHostname(
  hostname: string,
): Promise<TenantDomain | null> {
  const canonical = canonicalPublicHostname(hostname);
  if (!canonical) return null;
  return prisma.tenantDomain.findUnique({ where: { hostname: canonical } });
}

export async function listTenantDomains(
  tenantId: string,
  options?: { includeRemoved?: boolean },
): Promise<TenantDomain[]> {
  const statusFilter: Prisma.TenantDomainWhereInput["status"] = options?.includeRemoved
    ? undefined
    : { not: "removed" };

  return prisma.tenantDomain.findMany({
    where: {
      tenantId,
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
  });
}

export async function getPrimaryActiveDomain(
  tenantId: string,
): Promise<TenantDomain | null> {
  return prisma.tenantDomain.findFirst({
    where: {
      tenantId,
      isPrimary: true,
      status: "active",
    },
  });
}

export async function countActiveDomainsForTenant(tenantId: string): Promise<number> {
  return prisma.tenantDomain.count({
    where: { tenantId, status: "active" },
  });
}
