import { headers } from "next/headers";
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

/**
 * Resolves the public tenant for the incoming request. Looks up by:
 *   1. `?tenant=<slug>` query param (dev convenience)
 *   2. `x-maslama-tenant` header (dev / reverse proxy)
 *   3. Subdomain of `MASLAMA_ROOT_DOMAIN` (production)
 *   4. Falls back to the default tenant slug (`MASLAMA_DEFAULT_TENANT_SLUG`,
 *      default `"maslama"`) so the existing storefront keeps working.
 */
export async function resolveTenantId(request?: Request): Promise<string | null> {
  const hint = extractDevTenantHint(request);
  let slug = hint;

  if (!slug) {
    const host = extractHost(request);
    if (host) slug = slugFromHost(host);
  }

  if (!slug) slug = DEFAULT_TENANT_SLUG;
  if (!slug) return null;

  const tenant = await prisma.tenant.findFirst({
    where: { slug, isActive: true },
    select: { id: true },
  });
  return tenant?.id ?? null;
}
