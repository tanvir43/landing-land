import type { TenantDomain } from "@/generated/prisma/client";
import { buildDnsInstructions } from "@/server/tenant-domains/tenant-domain-dns-config";
import type { TenantDomainDnsInstructions } from "@/server/tenant-domains/tenant-domain-dns-config";
import { toTenantDomainPublic, type TenantDomainPublic } from "@/server/tenant-domains/tenant-domain.types";

export type AdminTenantDomain = TenantDomainPublic & {
  dns: TenantDomainDnsInstructions;
  verificationToken: string | null;
};

export function serializeTenantDomainForAdmin(row: TenantDomain): AdminTenantDomain {
  return {
    ...toTenantDomainPublic(row),
    dns: buildDnsInstructions(row.hostname),
    verificationToken: row.status === "pending" ? row.verificationToken : null,
  };
}
