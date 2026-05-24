import { headers } from "next/headers";
import {
  classifyHost,
  extractHostFromHeaders,
  type HostClassification,
  type HostKind,
  MASLAMA_HOST_KIND_HEADER,
  MASLAMA_TENANT_SLUG_HEADER,
} from "@/lib/tenant/host";

export type RequestHostContext = HostClassification;

function readHeaders(): Headers | null {
  try {
    return headers();
  } catch {
    return null;
  }
}

export function getRequestHostFromHeaders(headerSource: Headers): string | null {
  return extractHostFromHeaders(headerSource);
}

/** Host + classification from middleware hints or raw request headers (RSC / route handlers). */
export function getRequestHostContext(): RequestHostContext {
  const h = readHeaders();
  if (!h) {
    return { hostname: "", kind: "unknown", tenantSlug: null };
  }

  const host = extractHostFromHeaders(h);
  const hintedKind = h.get(MASLAMA_HOST_KIND_HEADER) as HostKind | null;
  const hintedSlug = h.get(MASLAMA_TENANT_SLUG_HEADER);

  const classified = classifyHost(host);

  if (
    hintedKind &&
    (hintedKind === "platform" ||
      hintedKind === "subdomain" ||
      hintedKind === "custom" ||
      hintedKind === "unknown")
  ) {
    return {
      hostname: classified.hostname,
      kind: hintedKind,
      tenantSlug:
        hintedKind === "subdomain"
          ? (hintedSlug?.trim().toLowerCase() ?? classified.tenantSlug)
          : classified.tenantSlug,
    };
  }

  return classified;
}

export function isPlatformRequest(): boolean {
  return getRequestHostContext().kind === "platform";
}
