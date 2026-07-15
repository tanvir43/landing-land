import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { AdminAuthShell } from "@/components/admin/AdminAuthShell";
import { AdminSignupFormLoader } from "@/components/admin/AdminSignupFormLoader";

export const metadata = {
  title: "Sign up | Sniporder",
};

type SearchParams = Promise<{ callbackUrl?: string | string[] }>;

export default async function AdminSignupPage({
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
    <AdminAuthShell mode="signup" callbackUrl={callbackUrl}>
      <AdminSignupFormLoader />
    </AdminAuthShell>
  );
}
