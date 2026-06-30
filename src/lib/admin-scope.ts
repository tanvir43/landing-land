import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { readActiveTenantCookie } from "@/lib/active-tenant";

/** Extend with finer roles (e.g. viewer / editor) when product needs them. */
export type AdminRole = "super_admin" | "tenant_super_admin" | "tenant_admin";

/**
 * Server-component helper: returns an authenticated admin session or redirects
 * to the login page. Does not enforce a tenant scope.
 */
export async function getAdminSessionOrRedirect(): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/admin/login");
  return session;
}

export type AdminScope = {
  session: Session;
  tenantId: string;
  role: AdminRole;
};

/** Like `AdminScope` but `tenantId` may be null for super_admin in platform view. */
export type OptionalAdminScope = {
  session: Session;
  tenantId: string | null;
  role: AdminRole;
};

/**
 * Server-component helper for pages that can render without an impersonated tenant
 * (e.g. platform-wide settings). Super admins in platform view get `tenantId: null`
 * instead of being redirected.
 */
export async function getOptionalTenantScope(): Promise<OptionalAdminScope> {
  const session = await getAdminSessionOrRedirect();
  const role = (session.user?.role ?? "tenant_admin") as AdminRole;

  if (role === "super_admin") {
    return { session, tenantId: readActiveTenantCookie(), role };
  }

  const tenantId = session.user?.tenantId ?? null;
  if (!tenantId) redirect("/admin/login");
  return { session, tenantId, role };
}

/**
 * Server-component helper: returns a concrete tenant scope, or redirects:
 * - unauthenticated -> /admin/login
 * - super_admin with no active tenant -> /admin/tenants
 * - tenant_admin / tenant_super_admin with no tenantId -> /admin/login (misconfigured user)
 */
export async function getTenantScopeOrRedirect(): Promise<AdminScope> {
  const session = await getAdminSessionOrRedirect();
  const role = (session.user?.role ?? "tenant_admin") as AdminRole;

  if (role === "super_admin") {
    const active = readActiveTenantCookie();
    if (!active) redirect("/admin/tenants");
    return { session, tenantId: active, role };
  }

  if (role === "tenant_admin" || role === "tenant_super_admin") {
    const tenantId = session.user?.tenantId ?? null;
    if (!tenantId) redirect("/admin/login");
    return { session, tenantId, role };
  }

  redirect("/admin/login");
}
