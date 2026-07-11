import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

type Branding = { displayName?: string; accentColor?: string; logoUrl?: string };

function parseBranding(v: unknown): Branding {
  if (v && typeof v === "object" && !Array.isArray(v)) return v as Branding;
  return {};
}

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/admin/login");
  }

  const role = session.user.role ?? "tenant_admin";
  const activeTenantId =
    role === "super_admin" ? readActiveTenantCookie() : session.user.tenantId ?? null;

  const resolvedTenantId = activeTenantId ?? null;

  const [currentTenant, allTenants] = await Promise.all([
    resolvedTenantId
      ? prisma.tenant.findUnique({ where: { id: resolvedTenantId } })
      : Promise.resolve(null),
    role === "super_admin"
      ? prisma.tenant.findMany({
          where: { isActive: true, deletedAt: null },
          orderBy: { name: "asc" },
          select: { id: true, name: true, slug: true },
        })
      : Promise.resolve([]),
  ]);

  const branding: Branding = currentTenant ? parseBranding(currentTenant.branding) : {};
  const brand = {
    displayName:
      branding.displayName || currentTenant?.name || (role === "super_admin" ? "Sniporder" : "Admin"),
    accentColor: branding.accentColor ?? null,
  };

  return (
    <div className="flex min-h-screen bg-neutral-100">
      <AdminSidebar
        brand={brand}
        role={role}
        activeTenantId={role === "super_admin" ? activeTenantId : null}
        tenantsForPicker={role === "super_admin" ? allTenants : undefined}
      />
      <main className="min-w-0 flex-1 overflow-auto p-6 lg:p-8">{children}</main>
    </div>
  );
}
