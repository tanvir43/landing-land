import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { AdminSignupFormLoader } from "@/components/admin/AdminSignupFormLoader";

export const metadata = {
  title: "Sign up | Sniporder",
};

export default async function AdminSignupPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    redirect("/admin");
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950 p-4">
      <AdminSignupFormLoader />
    </div>
  );
}
