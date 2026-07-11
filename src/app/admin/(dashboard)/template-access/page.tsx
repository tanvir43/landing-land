import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TemplateAccessPlanEditor } from "@/components/admin/TemplateAccessPlanEditor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Landing template access | Sniporder Admin",
};

export default async function TenantScopedTemplateAccessPage() {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  if (role !== "super_admin") redirect("/admin");

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { id: true, name: true },
  });
  if (!tenant) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Tenant not found.
      </div>
    );
  }

  return (
    <TemplateAccessPlanEditor
      mode="tenant"
      tenantId={tenant.id}
      tenantName={tenant.name}
      backHref="/admin"
      backLabel="Back to dashboard"
    />
  );
}
