import type { Session } from "next-auth";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import { prisma } from "@/lib/prisma";

export async function requireAdmin(): Promise<
  { session: Session; response: null } | { session: null; response: Response }
> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return {
      session: null,
      response: Response.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, response: null };
}

export type TenantScope =
  | { mode: "platform"; tenantId: null; role: "super_admin" }
  | {
      mode: "tenant";
      tenantId: string;
      role: "super_admin" | "tenant_admin" | "tenant_super_admin";
    };

/**
 * Resolves the tenant scope for the current session.
 * - tenant_admin / tenant_super_admin: forced to their own tenantId (403 if missing).
 * - super_admin: honours the impersonation cookie; falls back to platform mode
 *   with no tenantId when no active tenant is selected.
 */
export function resolveTenantScope(
  session: Session,
):
  | { ok: true; scope: TenantScope }
  | { ok: false; response: Response } {
  const role = (session.user?.role ?? "tenant_admin") as string;
  const userTenantId = session.user?.tenantId ?? null;

  if (role === "super_admin") {
    const active = readActiveTenantCookie();
    if (active) {
      return {
        ok: true,
        scope: { mode: "tenant", tenantId: active, role: "super_admin" },
      };
    }
    return {
      ok: true,
      scope: { mode: "platform", tenantId: null, role: "super_admin" },
    };
  }

  if (role === "tenant_admin" || role === "tenant_super_admin") {
    if (!userTenantId) {
      return {
        ok: false,
        response: Response.json(
          { error: "Tenant admin is not bound to a tenant" },
          { status: 403 },
        ),
      };
    }
    return {
      ok: true,
      scope: {
        mode: "tenant",
        tenantId: userTenantId,
        role: role as "tenant_admin" | "tenant_super_admin",
      },
    };
  }

  return {
    ok: false,
    response: Response.json({ error: "Forbidden" }, { status: 403 }),
  };
}

type TenantScopedAdmin =
  | {
      session: Session;
      tenantId: string;
      role: "super_admin" | "tenant_admin" | "tenant_super_admin";
      response: null;
    }
  | {
      session: null;
      tenantId: null;
      role: null;
      response: Response;
    };

/**
 * Convenience wrapper: requires a logged-in admin and a concrete tenant scope.
 * Super admins who haven't picked an active tenant get a 400 instead of silently
 * querying every tenant's data — unless `explicitTenantId` is supplied (e.g.
 * template preview save/upload scoped to the showcase tenant).
 *
 * Because destructured properties lose the discriminated-union correlation,
 * callers should destructure and then use the non-null assertion on `response`
 * when `tenantId` is falsy:
 *
 *   const { tenantId, response } = await requireTenantScopedAdmin();
 *   if (!tenantId) return response!; // response is the prepared 4xx
 */
export async function requireTenantScopedAdmin(options?: {
  explicitTenantId?: string | null;
}): Promise<TenantScopedAdmin> {
  const { session, response } = await requireAdmin();
  if (!session) {
    return { session: null, tenantId: null, role: null, response: response! };
  }

  const scoped = resolveTenantScope(session);
  if (!scoped.ok) {
    return { session: null, tenantId: null, role: null, response: scoped.response };
  }

  if (scoped.scope.mode !== "tenant") {
    const explicit = options?.explicitTenantId?.trim();
    if (scoped.scope.role === "super_admin" && explicit) {
      const tenant = await prisma.tenant.findUnique({
        where: { id: explicit },
        select: { id: true, deletedAt: true, isActive: true },
      });
      if (!tenant) {
        return {
          session: null,
          tenantId: null,
          role: null,
          response: Response.json({ error: "Tenant not found" }, { status: 404 }),
        };
      }
      if (tenant.deletedAt || !tenant.isActive) {
        return {
          session: null,
          tenantId: null,
          role: null,
          response: Response.json({ error: "Tenant is not available" }, { status: 410 }),
        };
      }
      return {
        session,
        tenantId: explicit,
        role: "super_admin",
        response: null,
      };
    }
    return {
      session: null,
      tenantId: null,
      role: null,
      response: Response.json(
        { error: "Select a tenant before using this endpoint" },
        { status: 400 },
      ),
    };
  }

  return {
    session,
    tenantId: scoped.scope.tenantId,
    role: scoped.scope.role,
    response: null,
  };
}

/** Enforces super_admin role regardless of active tenant. */
export async function requireSuperAdmin(): Promise<
  { session: Session; response: null } | { session: null; response: Response }
> {
  const { session, response } = await requireAdmin();
  if (!session) return { session: null, response: response! };
  if (session.user?.role !== "super_admin") {
    return {
      session: null,
      response: Response.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, response: null };
}

/** True for roles that may perform destructive deletes on tenant-owned resources. */
export function tenantMayDelete(role: string | undefined): boolean {
  return role === "super_admin" || role === "tenant_super_admin";
}

/**
 * GET/PATCH tenant template access: super_admin only.
 */
export async function requireTenantTemplateAccessAdmin(): Promise<
  { session: Session; response: null } | { session: null; response: Response }
> {
  const { session, response } = await requireSuperAdmin();
  if (!session) return { session: null, response: response! };
  return { session, response: null };
}

/** Super admin (any tenant) or tenant-bound admins for their own tenant. */
export async function requireTenantDomainAdmin(
  tenantIdParam: string,
): Promise<{ session: Session; response: null } | { session: null; response: Response }> {
  const { session, response } = await requireAdmin();
  if (!session) return { session: null, response: response! };
  const role = (session.user?.role ?? "tenant_admin") as string;
  if (role === "super_admin") return { session, response: null };
  if (role === "tenant_admin" || role === "tenant_super_admin") {
    const userTenantId = session.user?.tenantId ?? null;
    if (!userTenantId || userTenantId !== tenantIdParam) {
      return {
        session: null,
        response: Response.json({ error: "Forbidden" }, { status: 403 }),
      };
    }
    return { session, response: null };
  }
  return { session: null, response: Response.json({ error: "Forbidden" }, { status: 403 }) };
}
