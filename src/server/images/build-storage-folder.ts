import type { UploadContext } from "@/lib/storage/types";

const BASE = "landing-builder";

export function buildStorageFolderPath(opts: {
  context: UploadContext;
  tenantId: string | null;
  landingPageId?: string | null;
  productId?: string | null;
}): string {
  if (opts.context === "site") {
    return `${BASE}/platform/site-settings`;
  }
  if (!opts.tenantId) {
    throw new Error("Tenant-scoped upload requires tenantId");
  }
  switch (opts.context) {
    case "page":
      return opts.landingPageId
        ? `${BASE}/tenants/${opts.tenantId}/pages/${opts.landingPageId}`
        : `${BASE}/tenants/${opts.tenantId}/pages/general`;
    case "product":
      return opts.productId
        ? `${BASE}/tenants/${opts.tenantId}/products/${opts.productId}`
        : `${BASE}/tenants/${opts.tenantId}/products/general`;
    case "funnel":
      return `${BASE}/tenants/${opts.tenantId}/funnel`;
    default:
      return `${BASE}/tenants/${opts.tenantId}/misc`;
  }
}
