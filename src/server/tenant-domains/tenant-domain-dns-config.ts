import { getRootDomain } from "@/lib/tenant/host";

/** Required CNAME target for tenant custom domains (production default). */
export const STOREFRONT_CNAME_TARGET = "shops.sniporder.com";

export type DnsInstructionRecord = {
  type: "CNAME";
  host: string;
  target: string;
  ttl: string;
};

export type TenantDomainDnsInstructions = {
  hostname: string;
  cnameTarget: string;
  records: DnsInstructionRecord[];
  apexNote: string;
};

/** DNS target tenants should CNAME (or ALIAS) their domain to. */
export function getStorefrontCnameTarget(): string {
  const fromEnv = process.env.SNIPORDER_STOREFRONT_CNAME_TARGET?.trim().toLowerCase();
  if (fromEnv) return fromEnv.replace(/\.$/, "");

  const root = getRootDomain();
  if (root) return `shops.${root}`;
  return STOREFRONT_CNAME_TARGET;
}

export function buildDnsInstructions(hostname: string): TenantDomainDnsInstructions {
  const cnameTarget = getStorefrontCnameTarget();
  return {
    hostname,
    cnameTarget,
    records: [
      {
        type: "CNAME",
        host: "@",
        target: cnameTarget,
        ttl: "Auto / 300",
      },
      {
        type: "CNAME",
        host: "www",
        target: cnameTarget,
        ttl: "Auto / 300",
      },
    ],
    apexNote: `Apex (${hostname}): use @ with ALIAS/ANAME/CNAME flattening to the target above if a plain CNAME on @ is not allowed — not a URL Redirect. Some registrars use the bare domain instead of @. Do not redirect apex → www; Sniporder redirects www → apex.`,
  };
}
