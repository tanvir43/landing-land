import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata = {
  title: "Admin Login | Sniporder",
};

export default async function AdminLoginPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    redirect("/admin");
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950 p-4">
      <AdminLoginForm />
    </div>
  );
}
