import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { ThemeBillingCopyForm } from "@/components/admin/ThemeBillingCopyForm";
import { ThemePaymentSettingsForm } from "@/components/admin/ThemePaymentSettingsForm";
import { ThemePurchasesManager } from "@/components/admin/ThemePurchasesManager";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Theme purchases | Sniporder Platform",
};

export default async function PlatformThemePurchasesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/admin/login");
  if (session.user.role !== "super_admin") redirect("/admin");

  return (
    <div className="max-w-6xl space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Platform
        </p>
        <h1 className="text-2xl font-bold text-neutral-900">Theme purchases</h1>
        <p className="max-w-2xl text-neutral-600">
          Manage tenant theme subscriptions, edit renew/expiry copy, and activate or deactivate
          individual purchases.
        </p>
      </header>

      <ThemePaymentSettingsForm />
      <ThemeBillingCopyForm />
      <ThemePurchasesManager />
    </div>
  );
}
