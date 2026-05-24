export { TenantDomainError, isTenantDomainError } from "@/server/tenant-domains/tenant-domain.errors";
export type { TenantDomainErrorCode } from "@/server/tenant-domains/tenant-domain.errors";

export {
  normalizeHostnameOrNull,
  normalizeTenantDomainHostname,
} from "@/server/tenant-domains/tenant-domain.normalize";

export {
  assertDomainIsActive,
  assertDomainOwnedByTenant,
  assertHostnameAvailableForTenant,
  assertReservedHostnameAllowed,
  assertTenantExists,
  resolveHostnameOwnership,
} from "@/server/tenant-domains/tenant-domain.validation";
export type { HostnameOwnership } from "@/server/tenant-domains/tenant-domain.validation";

export {
  countActiveDomainsForTenant,
  findActiveTenantDomainByHostname,
  findActiveTenantIdByHostname,
  getPrimaryActiveDomain,
  getTenantDomainByHostname,
  getTenantDomainById,
  listTenantDomains,
} from "@/server/tenant-domains/tenant-domain.queries";
export type { TenantDomainLookup } from "@/server/tenant-domains/tenant-domain.queries";

export {
  activateTenantDomain,
  clearLegacyTenantCustomDomain,
  createPendingTenantDomain,
  markTenantDomainFailed,
  removeTenantDomain,
  setPrimaryTenantDomain,
  upsertLegacyTenantCustomDomain,
  validateDomainOwnership,
  validateHostnameOwnership,
  verifyAndActivateTenantDomain,
} from "@/server/tenant-domains/tenant-domain.service";

export {
  buildDnsInstructions,
  getStorefrontCnameTarget,
  STOREFRONT_CNAME_TARGET,
} from "@/server/tenant-domains/tenant-domain-dns-config";
export type { DnsInstructionRecord, TenantDomainDnsInstructions } from "@/server/tenant-domains/tenant-domain-dns-config";

export {
  cnamePointsToStorefrontTarget,
  verifyHostnameDns,
} from "@/server/tenant-domains/tenant-domain-dns-verify";
export type {
  DnsVerificationMethod,
  DnsVerificationResult,
} from "@/server/tenant-domains/tenant-domain-dns-verify";

export type { VerifyTenantDomainResult } from "@/server/tenant-domains/tenant-domain.service";

export { serializeTenantDomainForAdmin } from "@/server/tenant-domains/tenant-domain.serialize";
export type { AdminTenantDomain } from "@/server/tenant-domains/tenant-domain.serialize";

export {
  TENANT_DOMAIN_STATUSES,
  toTenantDomainPublic,
} from "@/server/tenant-domains/tenant-domain.types";
export type { TenantDomainPublic, TenantDomainRecord } from "@/server/tenant-domains/tenant-domain.types";
