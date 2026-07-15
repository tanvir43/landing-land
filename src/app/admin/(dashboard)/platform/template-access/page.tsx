import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { TemplateAccessPlanEditor } from "@/components/admin/TemplateAccessPlanEditor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Template access (platform) | Sniporder Admin",
};

export default async function PlatformTemplateAccessPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/admin/login");
  if (session.user.role !== "super_admin") redirect("/admin");

  return <TemplateAccessPlanEditor mode="platform" />;
}
