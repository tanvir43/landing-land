import { canonicalPublicHostname } from "@/lib/custom-domain";

export type HostKind = "platform" | "subdomain" | "custom" | "unknown";

export type HostClassification = {
  hostname: string;
  kind: HostKind;
  tenantSlug: string | null;
};

const ROOT_DOMAIN = (
  process.env.SNIPORDER_ROOT_DOMAIN ??
  process.env.MASLAMA_ROOT_DOMAIN ??
  ""
).toLowerCase();

const PLATFORM_HOSTS = new Set(
  (
    process.env.SNIPORDER_PLATFORM_HOSTS ??
    "localhost,127.0.0.1"
  )
    .split(",")
    .map((h) => canonicalPublicHostname(h.trim().toLowerCase()))
    .filter(Boolean),
);

/** Hostname tenants CNAME to (e.g. `shops.sniporder.com`) — platform infra, not a tenant slug. */
function storefrontCnameTargetHost(): string | null {
  const fromEnv = process.env.SNIPORDER_STOREFRONT_CNAME_TARGET?.trim().toLowerCase();
  if (fromEnv) return canonicalPublicHostname(fromEnv.replace(/\.$/, ""));
  if (ROOT_DOMAIN) return canonicalPublicHostname(`shops.${ROOT_DOMAIN}`);
  return canonicalPublicHostname("shops.sniporder.com");
}

/** Platform apex used for subdomain tenant mapping (e.g. `acme.sniporder.com`). */
export function getRootDomain(): string {
  return ROOT_DOMAIN;
}

export function getPlatformHosts(): ReadonlySet<string> {
  return PLATFORM_HOSTS;
}

/** Prefer `X-Forwarded-Host` when behind a trusted reverse proxy. */
export function extractHostFromHeaders(headerSource: Headers): string | null {
  const middlewareHost = headerSource.get("x-maslama-host");
  if (middlewareHost?.trim()) {
    return middlewareHost.trim().toLowerCase();
  }

  const forwarded = headerSource.get("x-forwarded-host");
  const host = headerSource.get("host");
  const raw = (forwarded ?? host ?? "").trim().toLowerCase();
  return raw || null;
}

export function extractHost(request?: Request): string | null {
  if (request) {
    return extractHostFromHeaders(new Headers(request.headers));
  }
  return null;
}

export function hostnameFromHostHeader(hostHeader: string | null): string {
  if (!hostHeader) return "";
  return canonicalPublicHostname(hostHeader);
}

export function isPlatformHost(hostname: string): boolean {
  const canonical = canonicalPublicHostname(hostname);
  if (!canonical) return false;
  if (PLATFORM_HOSTS.has(canonical)) return true;
  const cnameTarget = storefrontCnameTargetHost();
  if (cnameTarget && canonical === cnameTarget) return true;
  if (ROOT_DOMAIN && (canonical === ROOT_DOMAIN || canonical === `www.${ROOT_DOMAIN}`)) {
    return true;
  }
  return false;
}

/** Primary platform hostname for redirects (admin, auth). */
export function getPlatformHostname(): string | null {
  if (ROOT_DOMAIN) return ROOT_DOMAIN;
  const host = Array.from(PLATFORM_HOSTS).find(
    (h) => h !== "localhost" && h !== "127.0.0.1",
  );
  if (host) return host;
  return storefrontCnameTargetHost();
}

export function isDevLocalHost(hostname: string): boolean {
  const canonical = canonicalPublicHostname(hostname);
  if (!canonical) return false;
  if (canonical === "localhost" || canonical === "127.0.0.1") return true;
  return /^\d+(\.\d+)*$/.test(canonical);
}

export function isTenantSubdomain(hostname: string): boolean {
  const canonical = canonicalPublicHostname(hostname);
  if (!ROOT_DOMAIN || !canonical.endsWith(`.${ROOT_DOMAIN}`)) return false;
  const sub = canonical.slice(0, -1 - ROOT_DOMAIN.length);
  return Boolean(sub && sub !== "www");
}

export function tenantSlugFromSubdomain(hostname: string): string | null {
  if (!isTenantSubdomain(hostname)) return null;
  const canonical = canonicalPublicHostname(hostname);
  const sub = canonical.slice(0, -1 - ROOT_DOMAIN.length);
  return sub || null;
}

export function isLikelyCustomDomain(hostname: string): boolean {
  const canonical = canonicalPublicHostname(hostname);
  if (!canonical) return false;
  if (isPlatformHost(canonical)) return false;
  if (isDevLocalHost(canonical)) return false;
  if (isTenantSubdomain(canonical)) return false;
  return canonical.includes(".");
}

export function classifyHost(hostHeader: string | null): HostClassification {
  const hostname = hostnameFromHostHeader(hostHeader);
  if (!hostname) {
    return { hostname: "", kind: "unknown", tenantSlug: null };
  }

  if (isPlatformHost(hostname)) {
    return { hostname, kind: "platform", tenantSlug: null };
  }

  const subdomainSlug = tenantSlugFromSubdomain(hostname);
  if (subdomainSlug) {
    return { hostname, kind: "subdomain", tenantSlug: subdomainSlug };
  }

  if (isLikelyCustomDomain(hostname)) {
    return { hostname, kind: "custom", tenantSlug: null };
  }

  return { hostname, kind: "unknown", tenantSlug: null };
}

/** Raw host label may include `www.` — used for apex redirects on tenant custom domains. */
export function hostHeaderHasWwwPrefix(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const label = hostHeader.split(":")[0].trim().toLowerCase();
  return label.startsWith("www.");
}

export const MASLAMA_HOST_HEADER = "x-maslama-host";
export const MASLAMA_HOST_KIND_HEADER = "x-maslama-host-kind";
export const MASLAMA_TENANT_SLUG_HEADER = "x-maslama-tenant-slug";
export const MASLAMA_DEV_TENANT_HEADER = "x-maslama-tenant";
