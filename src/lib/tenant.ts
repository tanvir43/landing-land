import { headers } from "next/headers";
import { canonicalPublicHostname } from "@/lib/custom-domain";
import { prisma } from "@/lib/prisma";

const ROOT_DOMAIN = (process.env.MASLAMA_ROOT_DOMAIN ?? "").toLowerCase();
const DEFAULT_TENANT_SLUG = (process.env.MASLAMA_DEFAULT_TENANT_SLUG ?? "maslama").toLowerCase();

function extractHost(request?: Request): string | null {
  if (request) {
    const h = new Headers(request.headers);
    const forwarded = h.get("x-forwarded-host");
    const host = h.get("host");
    return (forwarded ?? host ?? "").toLowerCase() || null;
  }
  try {
    const h = headers();
    return (h.get("x-forwarded-host") ?? h.get("host") ?? "").toLowerCase() || null;
  } catch {
    return null;
  }
}

/** Next.js `searchParams.tenant` or a single query value coerced to a slug. */
function coalesceTenantQueryParam(value: string | string[] | undefined | null): string | null {
  if (value == null) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  const t = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return t || null;
}

function extractDevTenantHint(request?: Request): string | null {
  const h = request ? new Headers(request.headers) : headersSafe();
  if (!h) return null;
  const headerHint = h.get("x-maslama-tenant");
  if (headerHint && headerHint.trim()) return headerHint.trim().toLowerCase();

  if (request) {
    try {
      const url = new URL(request.url);
      const q = url.searchParams.get("tenant");
      if (q && q.trim()) return q.trim().toLowerCase();
    } catch {
      /* ignore */
    }
  }
  return null;
}

function headersSafe(): Headers | null {
  try {
    return headers();
  } catch {
    return null;
  }
}

function slugFromHost(host: string): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0];

  if (ROOT_DOMAIN && hostname.endsWith(`.${ROOT_DOMAIN}`)) {
    const sub = hostname.slice(0, -1 - ROOT_DOMAIN.length);
    if (sub && sub !== "www") return sub;
  }

  if (hostname === "localhost" || /^\d+(\.\d+)*$/.test(hostname)) {
    return null;
  }

  const parts = hostname.split(".");
  if (parts.length >= 3) {
    const sub = parts[0];
    if (sub && sub !== "www") return sub;
  }
  return null;
}

/** When the browser `Host` matches `Tenant.customDomain`, returns that tenant id. */
export async function findTenantIdByCustomDomainHost(hostHeader: string | null): Promise<string | null> {
  if (!hostHeader) return null;
  const canonical = canonicalPublicHostname(hostHeader);
  if (!canonical) return null;
  const tenant = await prisma.tenant.findFirst({
    where: { isActive: true, customDomain: canonical },
    select: { id: true },
  });
  return tenant?.id ?? null;
}

/**
 * Resolves the public tenant for the incoming request. Looks up by:
 *   1. `tenantSearchParam` when passed (App Router pages pass `searchParams.tenant`
 *      so showcase links like `/landing/x?tenant=…` work without a `Request`)
 *   2. `?tenant=<slug>` on the request URL, or `x-maslama-tenant` header
 *   3. `Host` matching `Tenant.customDomain` (apex or bare hostname; `www.` ignored)
 *   4. Subdomain of `MASLAMA_ROOT_DOMAIN` (production)
 *   5. Falls back to the default tenant slug (`MASLAMA_DEFAULT_TENANT_SLUG`,
 *      default `"maslama"`) so the existing storefront keeps working.
 */
export async function resolveTenantId(
  request?: Request,
  tenantSearchParam?: string | string[] | undefined,
): Promise<string | null> {
  const fromPage = coalesceTenantQueryParam(tenantSearchParam);
  const hint = fromPage ?? extractDevTenantHint(request);
  let slug = hint;

  if (!slug) {
    const host = extractHost(request);
    if (host) {
      const byDomain = await findTenantIdByCustomDomainHost(host);
      if (byDomain) return byDomain;
      slug = slugFromHost(host);
    }
  }

  if (!slug) slug = DEFAULT_TENANT_SLUG;
  if (!slug) return null;

  const tenant = await prisma.tenant.findFirst({
    where: { slug, isActive: true },
    select: { id: true },
  });
  return tenant?.id ?? null;
}
