import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { canonicalPublicHostname } from "@/lib/custom-domain";
import {
  classifyHost,
  extractHostFromHeaders,
  getPlatformHostname,
  hostHeaderHasWwwPrefix,
  isLikelyCustomDomain,
  MASLAMA_HOST_HEADER,
  MASLAMA_HOST_KIND_HEADER,
  MASLAMA_TENANT_SLUG_HEADER,
} from "@/lib/tenant/host";

function requestProtocol(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.nextUrl.protocol.replace(":", "");
}

/**
 * Optional `www.` → apex redirect for tenant custom domains (not platform `www`).
 */
export function maybeWwwToApexRedirect(req: NextRequest): NextResponse | null {
  const rawHost =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  if (!hostHeaderHasWwwPrefix(rawHost)) return null;

  const apex = canonicalPublicHostname(rawHost);
  if (!apex || !isLikelyCustomDomain(apex)) return null;

  const protocol = requestProtocol(req);
  const destination = new URL(req.nextUrl.pathname + req.nextUrl.search, `${protocol}://${apex}`);
  return NextResponse.redirect(destination, 308);
}

/** Classify host and attach hints for downstream RSC / API handlers. */
export function attachHostHeaders(req: NextRequest): NextResponse {
  const rawHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const classification = classifyHost(rawHost || null);

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set(MASLAMA_HOST_HEADER, classification.hostname);
  requestHeaders.set(MASLAMA_HOST_KIND_HEADER, classification.kind);
  if (classification.tenantSlug) {
    requestHeaders.set(MASLAMA_TENANT_SLUG_HEADER, classification.tenantSlug);
  } else {
    requestHeaders.delete(MASLAMA_TENANT_SLUG_HEADER);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export function hostKindFromRequest(req: NextRequest): string {
  const host = extractHostFromHeaders(req.headers);
  return classifyHost(host).kind;
}

/** Send `/admin/*` on tenant/custom hosts to the platform apex (auth + dashboard live there). */
export function redirectAdminToPlatformOrigin(req: NextRequest): NextResponse | null {
  const platformHost = getPlatformHostname();
  if (!platformHost) return null;

  const protocol = requestProtocol(req);
  const destination = new URL(
    req.nextUrl.pathname + req.nextUrl.search,
    `${protocol}://${platformHost}`,
  );
  return NextResponse.redirect(destination, 307);
}
