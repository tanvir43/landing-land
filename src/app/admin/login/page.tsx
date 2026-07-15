import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { AdminAuthShell } from "@/components/admin/AdminAuthShell";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata = {
  title: "Admin Login | Sniporder",
};

type SearchParams = Promise<{ callbackUrl?: string | string[] }>;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    redirect("/admin");
  }

  const params = await searchParams;
  const raw = params.callbackUrl;
  const callbackUrl = typeof raw === "string" && raw.startsWith("/") ? raw : "/admin";

  return (
    <AdminAuthShell mode="login" callbackUrl={callbackUrl}>
      <AdminLoginForm />
    </AdminAuthShell>
  );
}
