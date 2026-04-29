import { headers } from "next/headers";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/types";
import { getAdminSessionOrRedirect } from "@/lib/admin-scope";
import { readActiveTenantCookie } from "@/lib/active-tenant";
import Link from "next/link";
import { Package, ShoppingCart, Clock, Banknote, Users, Percent, ListTree } from "lucide-react";

export const metadata = {
  title: "Dashboard | Sniporder Admin",
};

function requestBaseUrl(): string {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

type LeadStatsPayload = {
  total: number;
  byStatus: Record<string, number>;
  conversionRate: number;
};

type PlatformCounts = {
  tenants: number;
  adminUsers: number;
  products: number;
  orders: number;
  leads: number;
};

function SuperAdminOverview({ counts, activeTenantSlug }: { counts: PlatformCounts; activeTenantSlug: string | null }) {
  const cards = [
    { label: "Tenants", value: counts.tenants, icon: Users, href: "/admin/tenants" },
    { label: "Admin users", value: counts.adminUsers, icon: Users, href: "/admin/tenants" },
    { label: "Products", value: counts.products, icon: Package, href: "/admin/tenants" },
    { label: "Orders", value: counts.orders, icon: ShoppingCart, href: "/admin/tenants" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-900">Platform overview</h1>
      <p className="mt-1 text-neutral-600">
        Super-admin view across every tenant on Sniporder. Pick a tenant from{" "}
        <Link href="/admin/tenants" className="font-medium text-emerald-700 underline">
          Tenants
        </Link>{" "}
        to manage that workspace as them.
      </p>

      {activeTenantSlug ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Currently impersonating: {activeTenantSlug}
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">{label}</p>
              <p className="text-xl font-bold text-neutral-900">{value}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const session = await getAdminSessionOrRedirect();
  const role = session.user.role;

  // Super-admin without an active tenant: show platform-wide overview.
  if (role === "super_admin") {
    const active = readActiveTenantCookie();
    if (!active) {
      const [tenants, adminUsers, products, orders, leads] = await Promise.all([
        prisma.tenant.count(),
        prisma.adminUser.count(),
        prisma.product.count(),
        prisma.order.count(),
        prisma.lead.count(),
      ]);
      return (
        <SuperAdminOverview
          counts={{ tenants, adminUsers, products, orders, leads }}
          activeTenantSlug={null}
        />
      );
    }
  }

  // Tenant-scoped dashboard for tenant_admin or impersonating super_admin.
  const tenantId =
    role === "super_admin" ? readActiveTenantCookie() : session.user.tenantId ?? null;
  if (!tenantId) {
    // super_admin: no active tenant selected → go pick one.
    // tenant_admin: misconfigured account (no tenantId) → force re-login.
    redirect(role === "super_admin" ? "/admin/tenants" : "/admin/login");
  }

  const [orderCount, pendingCount, productCount, ordersForRevenue, leadStatsRes, tenant] =
    await Promise.all([
      prisma.order.count({ where: { tenantId } }),
      prisma.order.count({ where: { tenantId, status: "pending" } }),
      prisma.product.count({ where: { tenantId } }),
      prisma.order.findMany({
        where: { tenantId, status: { not: "cancelled" } },
        select: { totalAmount: true },
      }),
      fetch(`${requestBaseUrl()}/api/leads/stats`, {
        cache: "no-store",
        headers: { cookie: headers().get("cookie") ?? "" },
      }),
      prisma.tenant.findUnique({ where: { id: tenantId }, select: { name: true, slug: true } }),
    ]);

  let leadStats: LeadStatsPayload | null = null;
  if (leadStatsRes.ok) {
    const data: unknown = await leadStatsRes.json();
    if (
      data !== null &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      typeof (data as LeadStatsPayload).total === "number" &&
      typeof (data as LeadStatsPayload).conversionRate === "number" &&
      (data as LeadStatsPayload).byStatus !== null &&
      typeof (data as LeadStatsPayload).byStatus === "object" &&
      !Array.isArray((data as LeadStatsPayload).byStatus)
    ) {
      leadStats = data as LeadStatsPayload;
    }
  }

  const revenue = ordersForRevenue.reduce(
    (sum, o) => sum + decimalToNumber(o.totalAmount),
    0,
  );

  const cards = [
    { label: "Total orders", value: orderCount, icon: ShoppingCart, href: "/admin/orders" },
    { label: "Pending orders", value: pendingCount, icon: Clock, href: "/admin/orders?status=pending" },
    { label: "Products", value: productCount, icon: Package, href: "/admin/products" },
    {
      label: "Revenue (excl. cancelled)",
      value: `${revenue.toLocaleString("en-BD", { maximumFractionDigits: 0 })} ৳`,
      icon: Banknote,
      href: "/admin/orders",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
      <p className="mt-1 text-neutral-600">
        {tenant ? `${tenant.name} · ` : ""}Overview of your marketing landing activity.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-neutral-500">{label}</p>
              <p className="text-xl font-bold text-neutral-900">{value}</p>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-neutral-900">Lead pipeline</h2>
      <p className="mt-1 text-sm text-neutral-600">Counts from your lead records.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/leads"
          className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-neutral-500">Total leads</p>
            <p className="text-xl font-bold text-neutral-900">
              {leadStats != null ? leadStats.total.toLocaleString("en-BD") : "—"}
            </p>
          </div>
        </Link>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <ListTree className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-neutral-500">Leads per status</p>
              {leadStats != null ? (
                <dl className="mt-2 space-y-1 text-sm">
                  {(["NEW", "CONTACTED", "INTERESTED", "WON", "LOST"] as const).map((key) => (
                    <div key={key} className="flex justify-between gap-4">
                      <dt className="text-neutral-600">{key}</dt>
                      <dd className="font-medium tabular-nums text-neutral-900">
                        {(leadStats.byStatus[key] ?? 0).toLocaleString("en-BD")}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-neutral-500">Could not load stats.</p>
              )}
            </div>
          </div>
        </div>

        <Link
          href="/admin/leads"
          className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-neutral-500">Conversion (WON ÷ total)</p>
            <p className="text-xl font-bold text-neutral-900">
              {leadStats != null
                ? `${(leadStats.conversionRate * 100).toLocaleString("en-BD", {
                    maximumFractionDigits: 1,
                    minimumFractionDigits: 0,
                  })}%`
                : "—"}
            </p>
          </div>
        </Link>
      </div>

      <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-neutral-900">Quick actions</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Add product
          </Link>
          <Link
            href="/admin/settings"
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            Edit landing settings
          </Link>
        </ul>
      </div>
    </div>
  );
}
