import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { TemplateAccessPlanEditor } from "@/components/admin/TemplateAccessPlanEditor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tenant template access | Sniporder Admin",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function TenantTemplateAccessPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/admin/login");
  if (session.user.role !== "super_admin") redirect("/admin");

  const { id } = await params;

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!tenant) notFound();

  return (
    <TemplateAccessPlanEditor
      mode="tenant"
      tenantId={tenant.id}
      tenantName={tenant.name}
      backHref="/admin/tenants"
      backLabel="Back to tenants"
    />
  );
}
