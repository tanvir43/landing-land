import dns from "node:dns/promises";
import { canonicalPublicHostname } from "@/lib/custom-domain";
import { getStorefrontCnameTarget } from "@/server/tenant-domains/tenant-domain-dns-config";

export type DnsVerificationMethod = "cname" | "a-record-fallback";

export type DnsVerificationResult = {
  ok: boolean;
  message: string;
  checkedHost: string;
  expectedTarget: string;
  method?: DnsVerificationMethod;
  /** CNAME values observed during lookup (when present). */
  observedCnames?: string[];
};

function normalizeDnsHost(value: string): string {
  return canonicalPublicHostname(value.replace(/\.$/, ""));
}

export function cnamePointsToStorefrontTarget(
  cname: string,
  target: string,
): boolean {
  const normalized = normalizeDnsHost(cname);
  const normalizedTarget = normalizeDnsHost(target);
  return (
    normalized === normalizedTarget ||
    normalized.endsWith(`.${normalizedTarget}`)
  );
}

function isBenignDnsError(code: string | undefined): boolean {
  return code === "ENODATA" || code === "ENOTFOUND" || code === "ESERVFAIL";
}

async function resolveCnameRecords(hostname: string): Promise<string[] | null> {
  try {
    return await dns.resolveCname(hostname);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (isBenignDnsError(code)) return null;
    throw err;
  }
}

async function hostSharesTargetIpv4(
  hostname: string,
  target: string,
): Promise<boolean> {
  try {
    const [hostIps, targetIps] = await Promise.all([
      dns.resolve4(hostname),
      dns.resolve4(normalizeDnsHost(target)),
    ]);
    return hostIps.some((ip) => targetIps.includes(ip));
  } catch {
    return false;
  }
}

type HostLookupResult =
  | { ok: true; method: DnsVerificationMethod; checkedHost: string }
  | {
      ok: false;
      checkedHost: string;
      observedCnames: string[];
      wrongTarget?: string;
    };

async function lookupHostAgainstTarget(
  hostname: string,
  target: string,
): Promise<HostLookupResult> {
  const checkedHost = normalizeDnsHost(hostname);
  const cnames = await resolveCnameRecords(checkedHost);

  if (cnames?.length) {
    const match = cnames.find((c) => cnamePointsToStorefrontTarget(c, target));
    if (match) {
      return { ok: true, method: "cname", checkedHost };
    }
    const wrong = normalizeDnsHost(cnames[0] ?? "");
    return {
      ok: false,
      checkedHost,
      observedCnames: cnames.map(normalizeDnsHost),
      wrongTarget: wrong || undefined,
    };
  }

  if (await hostSharesTargetIpv4(checkedHost, target)) {
    return { ok: true, method: "a-record-fallback", checkedHost };
  }

  return { ok: false, checkedHost, observedCnames: [] };
}

function failureMessage(
  apexHost: string,
  target: string,
  detail: { checkedHost: string; observedCnames: string[]; wrongTarget?: string },
): string {
  if (detail.wrongTarget && !cnamePointsToStorefrontTarget(detail.wrongTarget, target)) {
    return `DNS points to ${detail.wrongTarget} instead of ${target}. Update your CNAME (or ALIAS) to ${target}, then verify again.`;
  }
  if (detail.observedCnames.length > 0) {
    return `CNAME found but not pointing to ${target}. Set ${detail.checkedHost} → ${target}, then verify again.`;
  }
  return `DNS not verified yet. Point ${apexHost} (CNAME or ALIAS) to ${target}, then try again.`;
}

/**
 * Checks public DNS for a CNAME (or matching A record) from hostname → storefront target.
 */
export async function verifyHostnameDns(
  hostname: string,
  expectedTarget = getStorefrontCnameTarget(),
): Promise<DnsVerificationResult> {
  const checkedHost = normalizeDnsHost(hostname);
  const target = normalizeDnsHost(expectedTarget);

  if (!checkedHost) {
    return {
      ok: false,
      message: "Invalid hostname",
      checkedHost: "",
      expectedTarget: target,
    };
  }

  const hostsToTry = [checkedHost];
  if (!checkedHost.startsWith("www.")) {
    hostsToTry.push(`www.${checkedHost}`);
  }

  let lastFailure: HostLookupResult | null = null;

  try {
    for (const host of hostsToTry) {
      const result = await lookupHostAgainstTarget(host, target);
      if (result.ok) {
        return {
          ok: true,
          message:
            host === checkedHost
              ? "DNS verified — domain points to Sniporder."
              : `DNS verified via www.${checkedHost}. Point apex (@) to the same target so both work.`,
          checkedHost: host,
          expectedTarget: target,
          method: result.method,
        };
      }
      lastFailure = result;
    }
  } catch {
    return {
      ok: false,
      message:
        "Could not complete DNS lookup. Wait a few minutes for propagation and try again.",
      checkedHost,
      expectedTarget: target,
    };
  }

  const detail = lastFailure ?? {
    ok: false as const,
    checkedHost,
    observedCnames: [] as string[],
  };

  return {
    ok: false,
    message: failureMessage(checkedHost, target, detail),
    checkedHost: detail.checkedHost,
    expectedTarget: target,
    observedCnames: detail.observedCnames.length ? detail.observedCnames : undefined,
  };
}
