import { prisma } from "@/lib/prisma";
import {
  getRootDomain,
  isPlatformHost,
  isTenantSubdomain,
} from "@/lib/tenant/host";
import { TenantDomainError } from "@/server/tenant-domains/tenant-domain.errors";
import { normalizeHostnameOrNull } from "@/server/tenant-domains/tenant-domain.normalize";
import type { TenantDomain } from "@/generated/prisma/client";

export function assertReservedHostnameAllowed(hostname: string): void {
  if (isPlatformHost(hostname)) {
    throw new TenantDomainError(
      "RESERVED_HOSTNAME",
      "This hostname is reserved for the platform",
      400,
    );
  }

  if (isTenantSubdomain(hostname)) {
    throw new TenantDomainError(
      "RESERVED_HOSTNAME",
      `Use a custom apex domain instead of a ${getRootDomain() || "platform"} subdomain`,
      400,
    );
  }
}

export type HostnameOwnership = {
  hostname: string;
  tenantId: string | null;
  source: "tenant_domain" | "legacy_custom_domain" | null;
};

/**
 * Resolves which tenant (if any) owns a canonical hostname across `TenantDomain` and legacy `Tenant.customDomain`.
 */
export async function resolveHostnameOwnership(
  hostnameInput: string,
  options?: { excludeTenantId?: string },
): Promise<HostnameOwnership> {
  const hostname = normalizeHostnameOrNull(hostnameInput);
  if (!hostname) {
    return { hostname: "", tenantId: null, source: null };
  }

  const activeDomain = await prisma.tenantDomain.findFirst({
    where: {
      hostname,
      status: "active",
      ...(options?.excludeTenantId ? { tenantId: { not: options.excludeTenantId } } : {}),
    },
    select: { tenantId: true },
  });
  if (activeDomain) {
    return { hostname, tenantId: activeDomain.tenantId, source: "tenant_domain" };
  }

  const pendingDomain = await prisma.tenantDomain.findFirst({
    where: {
      hostname,
      status: { in: ["pending", "active"] },
      ...(options?.excludeTenantId ? { tenantId: { not: options.excludeTenantId } } : {}),
    },
    select: { tenantId: true, status: true },
  });
  if (pendingDomain) {
    return { hostname, tenantId: pendingDomain.tenantId, source: "tenant_domain" };
  }

  const legacyTenant = await prisma.tenant.findFirst({
    where: {
      customDomain: hostname,
      isActive: true,
      ...(options?.excludeTenantId ? { id: { not: options.excludeTenantId } } : {}),
    },
    select: { id: true },
  });
  if (legacyTenant) {
    return { hostname, tenantId: legacyTenant.id, source: "legacy_custom_domain" };
  }

  return { hostname, tenantId: null, source: null };
}

/** Ensures hostname is not assigned to another tenant (unique enforcement). */
export async function assertHostnameAvailableForTenant(
  hostname: string,
  tenantId: string,
): Promise<void> {
  const ownership = await resolveHostnameOwnership(hostname, { excludeTenantId: tenantId });
  if (ownership.tenantId && ownership.tenantId !== tenantId) {
    throw new TenantDomainError(
      "HOSTNAME_TAKEN",
      "This hostname is already assigned to another tenant",
      409,
    );
  }

  const existingRow = await prisma.tenantDomain.findUnique({
    where: { hostname },
    select: { tenantId: true, status: true },
  });
  if (existingRow && existingRow.tenantId !== tenantId && existingRow.status !== "removed") {
    throw new TenantDomainError(
      "HOSTNAME_TAKEN",
      "This hostname is already registered",
      409,
    );
  }
}

export function assertDomainOwnedByTenant(
  domain: Pick<TenantDomain, "tenantId"> | null | undefined,
  tenantId: string,
): asserts domain is TenantDomain {
  if (!domain || domain.tenantId !== tenantId) {
    throw new TenantDomainError("DOMAIN_NOT_OWNED", "Domain not found for this tenant", 404);
  }
}

export async function assertTenantExists(tenantId: string): Promise<void> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { id: true, isActive: true },
  });
  if (!tenant) {
    throw new TenantDomainError("TENANT_NOT_FOUND", "Tenant not found", 404);
  }
}

export function assertDomainIsActive(
  domain: Pick<TenantDomain, "status">,
): void {
  if (domain.status !== "active") {
    throw new TenantDomainError("DOMAIN_NOT_ACTIVE", "Domain is not active", 400);
  }
}
