import { cookies } from "next/headers";

export const ACTIVE_TENANT_COOKIE = "ms_active_tenant";

/** Reads the super-admin's currently impersonated tenant id from the cookie. */
export function readActiveTenantCookie(): string | null {
  const jar = cookies();
  const v = jar.get(ACTIVE_TENANT_COOKIE)?.value;
  return v && v.length > 0 ? v : null;
}
