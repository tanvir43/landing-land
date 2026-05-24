import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { TenantDomain } from "@/generated/prisma/client";
import { TenantDomainError } from "@/server/tenant-domains/tenant-domain.errors";
import { normalizeTenantDomainHostname } from "@/server/tenant-domains/tenant-domain.normalize";
import {
  getTenantDomainById,
} from "@/server/tenant-domains/tenant-domain.queries";
import { toTenantDomainPublic, type TenantDomainPublic } from "@/server/tenant-domains/tenant-domain.types";
import {
  assertDomainIsActive,
  assertDomainOwnedByTenant,
  assertHostnameAvailableForTenant,
  assertReservedHostnameAllowed,
  assertTenantExists,
} from "@/server/tenant-domains/tenant-domain.validation";
import { verifyHostnameDns } from "@/server/tenant-domains/tenant-domain-dns-verify";
import type { DnsVerificationResult } from "@/server/tenant-domains/tenant-domain-dns-verify";

export type VerifyTenantDomainResult = {
  ok: boolean;
  domain: TenantDomainPublic;
  verification: DnsVerificationResult;
};

async function resetFailedDomainForVerificationRetry(
  domain: TenantDomain,
): Promise<TenantDomain> {
  return prisma.tenantDomain.update({
    where: { id: domain.id },
    data: {
      status: "pending",
      verificationToken: generateVerificationToken(),
    },
  });
}

function generateVerificationToken(): string {
  return randomBytes(16).toString("hex");
}

async function syncTenantCustomDomainFromPrimary(
  tx: Pick<typeof prisma, "tenant" | "tenantDomain">,
  tenantId: string,
): Promise<void> {
  const primary = await tx.tenantDomain.findFirst({
    where: { tenantId, isPrimary: true, status: "active" },
    select: { hostname: true },
  });

  await tx.tenant.update({
    where: { id: tenantId },
    data: { customDomain: primary?.hostname ?? null },
  });
}

async function clearPrimaryFlagForTenant(
  tx: Pick<typeof prisma, "tenantDomain">,
  tenantId: string,
  exceptDomainId?: string,
): Promise<void> {
  await tx.tenantDomain.updateMany({
    where: {
      tenantId,
      isPrimary: true,
      ...(exceptDomainId ? { id: { not: exceptDomainId } } : {}),
    },
    data: { isPrimary: false },
  });
}

export async function createPendingTenantDomain(input: {
  tenantId: string;
  hostname: unknown;
  makePrimary?: boolean;
}): Promise<TenantDomainPublic> {
  const hostname = normalizeTenantDomainHostname(input.hostname);
  assertReservedHostnameAllowed(hostname);
  await assertTenantExists(input.tenantId);
  await assertHostnameAvailableForTenant(hostname, input.tenantId);

  const makePrimary = input.makePrimary ?? true;
  const verificationToken = generateVerificationToken();

  const domain = await prisma.$transaction(async (tx) => {
    const existing = await tx.tenantDomain.findUnique({ where: { hostname } });

    if (existing) {
      if (existing.tenantId !== input.tenantId) {
        throw new TenantDomainError(
          "HOSTNAME_TAKEN",
          "This hostname is already registered",
          409,
        );
      }
      if (existing.status === "removed") {
        if (makePrimary) {
          await clearPrimaryFlagForTenant(tx, input.tenantId, existing.id);
        }
        return tx.tenantDomain.update({
          where: { id: existing.id },
          data: {
            status: "pending",
            verificationMethod: "cname",
            verificationToken,
            verifiedAt: null,
            sslStatus: "pending",
            isPrimary: makePrimary ? true : existing.isPrimary,
          },
        });
      }
      throw new TenantDomainError(
        "CONFLICT",
        "This hostname is already connected for this tenant",
        409,
      );
    }

    if (makePrimary) {
      await clearPrimaryFlagForTenant(tx, input.tenantId);
    }

    return tx.tenantDomain.create({
      data: {
        tenantId: input.tenantId,
        hostname,
        isPrimary: makePrimary,
        status: "pending",
        verificationMethod: "cname",
        verificationToken,
      },
    });
  });

  return toTenantDomainPublic(domain);
}

export async function activateTenantDomain(input: {
  tenantId: string;
  domainId: string;
  verificationMethod?: string;
}): Promise<TenantDomainPublic> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);

  if (domain.status === "removed") {
    throw new TenantDomainError("DOMAIN_NOT_FOUND", "Domain has been removed", 404);
  }

  await assertHostnameAvailableForTenant(domain.hostname, input.tenantId);

  const updated = await prisma.$transaction(async (tx) => {
    if (domain.isPrimary) {
      await clearPrimaryFlagForTenant(tx, input.tenantId, domain.id);
    }

    const row = await tx.tenantDomain.update({
      where: { id: domain.id },
      data: {
        status: "active",
        verifiedAt: new Date(),
        verificationMethod: input.verificationMethod ?? domain.verificationMethod,
        sslStatus: "active",
        verificationToken: null,
      },
    });

    if (row.isPrimary) {
      await syncTenantCustomDomainFromPrimary(tx, input.tenantId);
    }

    return row;
  });

  return toTenantDomainPublic(updated);
}

export async function markTenantDomainFailed(input: {
  tenantId: string;
  domainId: string;
}): Promise<TenantDomainPublic> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);

  const updated = await prisma.tenantDomain.update({
    where: { id: domain.id },
    data: {
      status: "failed",
      verificationToken: null,
    },
  });

  if (domain.isPrimary) {
    await prisma.$transaction(async (tx) => {
      await syncTenantCustomDomainFromPrimary(tx, input.tenantId);
    });
  }

  return toTenantDomainPublic(updated);
}

export async function removeTenantDomain(input: {
  tenantId: string;
  domainId: string;
}): Promise<TenantDomainPublic> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.tenantDomain.update({
      where: { id: domain.id },
      data: {
        status: "removed",
        isPrimary: false,
        verificationToken: null,
      },
    });

    if (domain.isPrimary) {
      await syncTenantCustomDomainFromPrimary(tx, input.tenantId);
    }

    return row;
  });

  return toTenantDomainPublic(updated);
}

export async function setPrimaryTenantDomain(input: {
  tenantId: string;
  domainId: string;
}): Promise<TenantDomainPublic> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);
  assertDomainIsActive(domain);

  const updated = await prisma.$transaction(async (tx) => {
    await clearPrimaryFlagForTenant(tx, input.tenantId, domain.id);
    const row = await tx.tenantDomain.update({
      where: { id: domain.id },
      data: { isPrimary: true },
    });
    await syncTenantCustomDomainFromPrimary(tx, input.tenantId);
    return row;
  });

  return toTenantDomainPublic(updated);
}

/**
 * Dual-write helper for legacy `PATCH /api/tenants/:id` `{ customDomain }` until UI migrates to domain APIs.
 * Sets an active primary domain row and keeps `Tenant.customDomain` in sync.
 */
export async function upsertLegacyTenantCustomDomain(input: {
  tenantId: string;
  hostname: unknown;
}): Promise<{ customDomain: string | null; domain: TenantDomainPublic | null }> {
  if (input.hostname === null || input.hostname === "") {
    return clearLegacyTenantCustomDomain(input.tenantId);
  }

  const hostname = normalizeTenantDomainHostname(input.hostname);
  assertReservedHostnameAllowed(hostname);
  await assertTenantExists(input.tenantId);
  await assertHostnameAvailableForTenant(hostname, input.tenantId);

  const domain = await prisma.$transaction(async (tx) => {
    await clearPrimaryFlagForTenant(tx, input.tenantId);

    const existing = await tx.tenantDomain.findUnique({ where: { hostname } });
    let row: TenantDomain;

    if (existing) {
      if (existing.tenantId !== input.tenantId) {
        throw new TenantDomainError(
          "HOSTNAME_TAKEN",
          "This hostname is already assigned to another tenant",
          409,
        );
      }
      row = await tx.tenantDomain.update({
        where: { id: existing.id },
        data: {
          status: "active",
          isPrimary: true,
          verifiedAt: new Date(),
          verificationMethod: "manual",
          verificationToken: null,
          sslStatus: "active",
        },
      });
    } else {
      row = await tx.tenantDomain.create({
        data: {
          tenantId: input.tenantId,
          hostname,
          isPrimary: true,
          status: "active",
          verificationMethod: "manual",
          verifiedAt: new Date(),
          sslStatus: "active",
        },
      });
    }

    await tx.tenant.update({
      where: { id: input.tenantId },
      data: { customDomain: hostname },
    });

    return row;
  });

  return { customDomain: hostname, domain: toTenantDomainPublic(domain) };
}

export async function clearLegacyTenantCustomDomain(tenantId: string): Promise<{
  customDomain: null;
  domain: null;
}> {
  await assertTenantExists(tenantId);

  await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.findUnique({
      where: { id: tenantId },
      select: { customDomain: true },
    });

    if (tenant?.customDomain) {
      await tx.tenantDomain.updateMany({
        where: {
          tenantId,
          hostname: tenant.customDomain,
          status: { not: "removed" },
        },
        data: {
          status: "removed",
          isPrimary: false,
          verificationToken: null,
        },
      });
    } else {
      const primary = await tx.tenantDomain.findFirst({
        where: { tenantId, isPrimary: true, status: "active" },
        select: { id: true },
      });
      if (primary) {
        await tx.tenantDomain.update({
          where: { id: primary.id },
          data: {
            status: "removed",
            isPrimary: false,
            verificationToken: null,
          },
        });
      }
    }

    await tx.tenant.update({
      where: { id: tenantId },
      data: { customDomain: null },
    });
  });

  return { customDomain: null, domain: null };
}

export async function validateDomainOwnership(input: {
  tenantId: string;
  domainId: string;
}): Promise<TenantDomain> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);
  return domain;
}

export async function validateHostnameOwnership(input: {
  tenantId: string;
  hostname: unknown;
}): Promise<{ hostname: string; owned: boolean; domainId: string | null }> {
  const hostname = normalizeTenantDomainHostname(input.hostname);
  const domain = await prisma.tenantDomain.findFirst({
    where: {
      hostname,
      tenantId: input.tenantId,
      status: { not: "removed" },
    },
    select: { id: true },
  });

  return {
    hostname,
    owned: Boolean(domain),
    domainId: domain?.id ?? null,
  };
}

export async function verifyAndActivateTenantDomain(input: {
  tenantId: string;
  domainId: string;
}): Promise<VerifyTenantDomainResult> {
  const domain = await getTenantDomainById(input.domainId, input.tenantId);
  assertDomainOwnedByTenant(domain, input.tenantId);

  if (domain.status === "removed") {
    throw new TenantDomainError("DOMAIN_NOT_FOUND", "Domain has been removed", 404);
  }

  if (domain.status === "active") {
    const verification = await verifyHostnameDns(domain.hostname);
    return {
      ok: true,
      domain: toTenantDomainPublic(domain),
      verification: {
        ok: true,
        message: "Domain is already active.",
        checkedHost: domain.hostname,
        expectedTarget: verification.expectedTarget,
      },
    };
  }

  let row = domain;
  if (row.status === "failed") {
    row = await resetFailedDomainForVerificationRetry(row);
  }

  const verification = await verifyHostnameDns(row.hostname);
  if (!verification.ok) {
    const failed = await markTenantDomainFailed({
      tenantId: input.tenantId,
      domainId: row.id,
    });
    return { ok: false, domain: failed, verification };
  }

  const activated = await activateTenantDomain({
    tenantId: input.tenantId,
    domainId: row.id,
    verificationMethod: "cname",
  });

  return { ok: true, domain: activated, verification };
}
