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
        host: hostname,
        target: cnameTarget,
        ttl: "Auto / 300",
      },
    ],
    apexNote:
      "Apex domains (example.com) often cannot use a plain CNAME. Use your registrar’s ALIAS/ANAME/flattened record to the target above, or point www and redirect apex to www.",
  };
}
