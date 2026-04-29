import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { ALL_THEMES_FREE } from "@/lib/flags";
import { UnlockPremiumThemesButton } from "@/components/admin/UnlockPremiumThemesButton";

export const metadata = {
  title: "Premium Themes | Sniporder Admin",
};

export const dynamic = "force-dynamic";

function formatUnlockedAt(date: Date | null): string | null {
  if (!date) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export default async function BillingThemesPage() {
  const { tenantId, role } = await getTenantScopeOrRedirect();

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: {
      id: true,
      name: true,
      slug: true,
      premiumThemesUnlocked: true,
      premiumUnlockedAt: true,
    },
  });

  if (!tenant) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Tenant not found.
      </div>
    );
  }

  const effectivelyUnlocked = ALL_THEMES_FREE || tenant.premiumThemesUnlocked;
  const unlockedAt = formatUnlockedAt(tenant.premiumUnlockedAt);
  const canUnlock = role === "super_admin";

  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Billing
        </p>
        <h1 className="text-2xl font-bold text-neutral-900">Premium Themes</h1>
        <p className="text-neutral-600">
          Unlock the full landing-page template library for{" "}
          <span className="font-semibold">{tenant.name}</span>. One-time payment,
          tenant-wide — every landing page you create can use any premium theme.
        </p>
      </header>

      {ALL_THEMES_FREE ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-semibold text-emerald-900">
            All premium themes are currently free
          </p>
          <p className="mt-1 text-sm text-emerald-800">
            Every premium theme is already unlocked for your tenant while this promotion
            is active. You can pick any template from the gallery when creating a
            landing page — no payment required.
          </p>
        </div>
      ) : tenant.premiumThemesUnlocked ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-semibold text-emerald-900">
            Premium Themes unlocked
          </p>
          <p className="mt-1 text-sm text-emerald-800">
            Your tenant has full access to every premium template.
            {unlockedAt ? ` Unlocked ${unlockedAt}.` : ""}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm font-semibold text-amber-900">
            Premium Themes are locked
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Unlock the full library with a one-time BDT 499 payment. Free templates are
            still available at any time.
          </p>
        </div>
      )}

      <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-neutral-900">
              One-time unlock — BDT 499
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-600">
              <li>Unlocks every premium template, current and future.</li>
              <li>Applies to all landing pages under this tenant.</li>
              <li>You can still edit theme colors and blocks after selection.</li>
            </ul>
          </div>
          <div>
            {effectivelyUnlocked ? (
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Unlocked
                </span>
                <Link
                  href="/admin/landing-pages/new"
                  className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Browse templates →
                </Link>
              </div>
            ) : (
              <UnlockPremiumThemesButton
                tenantId={tenant.id}
                disabled={!canUnlock}
                disabledReason={
                  canUnlock
                    ? undefined
                    : "Only a platform super admin can unlock premium themes for your tenant. Contact support to upgrade."
                }
              />
            )}
          </div>
        </div>
      </section>

      <p className="text-xs text-neutral-500">
        Payment processing is handled out-of-band while the billing gateway is being
        finalised. Once unlocked, the status reflects immediately on all template
        pickers across your admin.
      </p>
    </div>
  );
}
