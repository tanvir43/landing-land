/**
 * Public tenant resolution API (host classification + DB lookup).
 * Implementation lives in `src/lib/tenant/*`.
 */

export {
  classifyHost,
  extractHost,
  extractHostFromHeaders,
  getPlatformHostname,
  getPlatformHosts,
  getRootDomain,
  hostnameFromHostHeader,
  hostHeaderHasWwwPrefix,
  isDevLocalHost,
  isLikelyCustomDomain,
  isPlatformHost,
  isTenantSubdomain,
  tenantSlugFromSubdomain,
  MASLAMA_DEV_TENANT_HEADER,
  MASLAMA_HOST_HEADER,
  MASLAMA_HOST_KIND_HEADER,
  MASLAMA_TENANT_SLUG_HEADER,
  type HostClassification,
  type HostKind,
} from "@/lib/tenant/host";

export {
  coalesceTenantQueryParam,
  findTenantIdByCustomDomainHost,
  findTenantIdBySlug,
  resolveTenantId,
  resolveTenantSlugFromHost,
} from "@/lib/tenant/resolve";

export {
  getRequestHostContext,
  getRequestHostFromHeaders,
  isPlatformRequest,
  type RequestHostContext,
} from "@/lib/tenant/context";
