import { canonicalPublicHostname, parseCustomDomainInput } from "@/lib/custom-domain";
import { TenantDomainError } from "@/server/tenant-domains/tenant-domain.errors";

/**
 * Normalizes user/API input to the canonical hostname stored on `TenantDomain.hostname`.
 * - lowercase
 * - no protocol, path, or query
 * - strips leading `www.`
 */
export function normalizeTenantDomainHostname(raw: unknown): string {
  if (raw === null || raw === undefined) {
    throw new TenantDomainError("INVALID_HOSTNAME", "Hostname is required");
  }

  try {
    const host = parseCustomDomainInput(raw);
    if (!host) {
      throw new TenantDomainError("INVALID_HOSTNAME", "Hostname is required");
    }
    return host;
  } catch {
    throw new TenantDomainError(
      "INVALID_HOSTNAME",
      "Invalid hostname (use a domain like example.com, no path or protocol)",
    );
  }
}

/** Normalize a raw host header or stored value without throwing on empty input. */
export function normalizeHostnameOrNull(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const canonical = canonicalPublicHostname(trimmed);
  return canonical || null;
}
