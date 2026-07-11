import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { canonicalPublicHostname } from "@/lib/custom-domain";
import { findActiveTenantIdByHostname } from "@/server/tenant-domains";
import {
  classifyHost,
  extractHost,
  extractHostFromHeaders,
  isDevLocalHost,
  isPlatformHost,
  MASLAMA_DEV_TENANT_HEADER,
  tenantSlugFromSubdomain,
} from "@/lib/tenant/host";

const DEV_DEFAULT_TENANT_SLUG = (
  process.env.SNIPORDER_DEV_DEFAULT_TENANT_SLUG ??
  process.env.MASLAMA_DEFAULT_TENANT_SLUG ??
  ""
).toLowerCase();

function headersSafe(): Headers | null {
  try {
    return headers();
  } catch {
    return null;
  }
}

function resolveHostHeader(request?: Request): string | null {
  if (request) {
    return extractHost(request);
  }
  const h = headersSafe();
  if (!h) return null;
  return extractHostFromHeaders(h);
}

/** Next.js `searchParams.tenant` or a single query value coerced to a slug. */
export function coalesceTenantQueryParam(
  value: string | string[] | undefined | null,
): string | null {
  if (value == null) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  const t = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return t || null;
}

function extractDevTenantHint(request?: Request): string | null {
  const h = request ? new Headers(request.headers) : headersSafe();
  if (!h) return null;

  const headerHint = h.get(MASLAMA_DEV_TENANT_HEADER);
  if (headerHint?.trim()) return headerHint.trim().toLowerCase();

  if (request) {
    try {
      const url = new URL(request.url);
      const q = url.searchParams.get("tenant");
      if (q?.trim()) return q.trim().toLowerCase();
    } catch {
      /* ignore */
    }
  }
  return null;
}

export async function findTenantIdBySlug(slug: string): Promise<string | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  const tenant = await prisma.tenant.findFirst({
    where: { slug: normalized, isActive: true, deletedAt: null },
    select: { id: true },
  });
  return tenant?.id ?? null;
}

/** When the browser `Host` matches an active tenant domain, returns that tenant id. */
export async function findTenantIdByCustomDomainHost(
  hostHeader: string | null,
): Promise<string | null> {
  return findActiveTenantIdByHostname(hostHeader);
}

async function resolveTenantIdFromHost(hostHeader: string | null): Promise<string | null> {
  if (!hostHeader) return null;

  const classification = classifyHost(hostHeader);

  if (classification.kind === "platform") {
    return null;
  }

  if (classification.kind === "custom") {
    return findTenantIdByCustomDomainHost(hostHeader);
  }

  if (classification.kind === "subdomain" && classification.tenantSlug) {
    return findTenantIdBySlug(classification.tenantSlug);
  }

  return null;
}

function devFallbackTenantSlug(hostHeader: string | null): string | null {
  if (!hostHeader || !DEV_DEFAULT_TENANT_SLUG) return null;
  const hostname = canonicalPublicHostname(hostHeader);
  if (!isDevLocalHost(hostname)) return null;
  if (isPlatformHost(hostname)) return null;
  return DEV_DEFAULT_TENANT_SLUG;
}

/**
 * Resolves the public tenant for the incoming request.
 *
 * Priority:
 *   1. `tenantSearchParam` / `?tenant=` / `x-maslama-tenant` (explicit override)
 *   2. Custom domain host → active `TenantDomain` (legacy `Tenant.customDomain` fallback)
 *   3. Tenant subdomain of root domain → `Tenant.slug`
 *   4. Dev localhost only → `SNIPORDER_DEV_DEFAULT_TENANT_SLUG` (or legacy `MASLAMA_DEFAULT_TENANT_SLUG`)
 *
 * Platform hosts never fall back to a default tenant.
 */
export async function resolveTenantId(
  request?: Request,
  tenantSearchParam?: string | string[] | undefined,
): Promise<string | null> {
  const fromPage = coalesceTenantQueryParam(tenantSearchParam);
  const hint = fromPage ?? extractDevTenantHint(request);

  if (hint) {
    return findTenantIdBySlug(hint);
  }

  const host = resolveHostHeader(request);
  if (host) {
    const byHost = await resolveTenantIdFromHost(host);
    if (byHost) return byHost;

    const devSlug = devFallbackTenantSlug(host);
    if (devSlug) {
      return findTenantIdBySlug(devSlug);
    }
  }

  return null;
}

/** Subdomain slug from host when present (no DB lookup). */
export function resolveTenantSlugFromHost(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  return tenantSlugFromSubdomain(hostHeader);
}
