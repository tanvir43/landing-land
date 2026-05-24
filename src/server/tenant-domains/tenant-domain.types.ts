import type { TenantDomain, TenantDomainStatus } from "@/generated/prisma/client";

export const TENANT_DOMAIN_STATUSES = [
  "pending",
  "active",
  "failed",
  "removed",
] as const satisfies readonly TenantDomainStatus[];

export type TenantDomainRecord = TenantDomain;

export type TenantDomainPublic = Pick<
  TenantDomain,
  | "id"
  | "tenantId"
  | "hostname"
  | "isPrimary"
  | "status"
  | "verificationMethod"
  | "verifiedAt"
  | "sslStatus"
  | "createdAt"
  | "updatedAt"
>;

export function toTenantDomainPublic(row: TenantDomain): TenantDomainPublic {
  return {
    id: row.id,
    tenantId: row.tenantId,
    hostname: row.hostname,
    isPrimary: row.isPrimary,
    status: row.status,
    verificationMethod: row.verificationMethod,
    verifiedAt: row.verifiedAt,
    sslStatus: row.sslStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
