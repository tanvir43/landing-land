import { redirect } from "next/navigation";

import { getOptionalTenantScope } from "@/lib/admin-scope";
import { getTemplateById } from "@/lib/landing-templates";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

/** Legacy route — plan settings now live on the unified catalog settings page. */
export default async function AdminTemplatePlanRedirectPage({ params }: Props) {
  const { role } = await getOptionalTenantScope();
  if (role !== "super_admin") redirect("/templates");

  const { id } = await params;
  if (!getTemplateById(id)) redirect("/templates");

  redirect(`/admin/templates/${encodeURIComponent(id)}/pricing`);
}
