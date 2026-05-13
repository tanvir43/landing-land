/** Hostname only: lowercase, no port, leading `www.` removed (canonical form we store on `Tenant.customDomain`). */
export function canonicalPublicHostname(hostHeader: string): string {
  const host = hostHeader.split(":")[0].trim().toLowerCase();
  if (!host) return "";
  return host.startsWith("www.") ? host.slice(4) : host;
}

const CUSTOM_DOMAIN_RE = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

/**
 * Accepts a bare host, or a pasted URL; returns canonical host or null to clear.
 * Throws `"invalid_domain"` for non-empty strings that are not plausible hostnames.
 */
export function parseCustomDomainInput(raw: unknown): string | null {
  if (raw === null) return null;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  let candidate = trimmed.split("/")[0].split("?")[0];
  if (candidate.includes("://")) {
    try {
      const u = new URL(candidate.startsWith("http") ? candidate : `https://${candidate}`);
      candidate = u.hostname;
    } catch {
      throw new Error("invalid_domain");
    }
  }
  const host = canonicalPublicHostname(candidate);
  if (!host) return null;
  if (!CUSTOM_DOMAIN_RE.test(host)) throw new Error("invalid_domain");
  return host;
}
