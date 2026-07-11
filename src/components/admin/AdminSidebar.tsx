"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  LogOut,
  ExternalLink,
  Megaphone,
  Users,
  Building2,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutTemplate,
  Layers,
  ClipboardList,
} from "lucide-react";
import { TenantPicker } from "@/components/admin/TenantPicker";

const COLLAPSED_STORAGE_KEY = "sniporder.adminSidebarCollapsed";

const tenantCorePart1 = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/landing-pages", label: "Landing pages", icon: Megaphone },
  { href: "/admin/your-themes", label: "Your Themes", icon: LayoutTemplate },
];

const superAdminCorePart1Extras = [
  {
    href: "/admin/landing-templates/by-plan",
    label: "Templates by plan",
    icon: ClipboardList,
  },
];

/** Per-tenant theme visibility / tiers only — does not change other tenants. */
const templateOverridesLink = {
  href: "/admin/template-access",
  label: "Tenant theme access",
  icon: Layers,
};

const tenantCorePart2 = [
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const superAdminCorePart2Extras = [
  { href: "/admin/billing/themes", label: "Premium Themes", icon: Sparkles },
];

const corePart1 = [...tenantCorePart1, ...superAdminCorePart1Extras];
const corePart2 = [...tenantCorePart2, ...superAdminCorePart2Extras];

const tenantNavLinks = [...tenantCorePart1, ...tenantCorePart2];

/** Super-admin must impersonate a tenant before opening these routes. */
const TENANT_SCOPED_HREFS = new Set([
  "/admin/products",
  "/admin/landing-pages",
  "/admin/your-themes",
  "/admin/landing-templates/by-plan",
  "/admin/template-access",
  "/admin/orders",
  "/admin/leads",
  "/admin/billing/themes",
]);

type TenantOption = { id: string; name: string; slug: string };

type Props = {
  brand: { displayName: string; accentColor: string | null };
  role: string;
  activeTenantId: string | null;
  tenantsForPicker?: TenantOption[];
};

export function AdminSidebar({ brand, role, activeTenantId, tenantsForPicker }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const isSuperAdmin = role === "super_admin";

  const links = isSuperAdmin
    ? [
        { href: "/admin/tenants", label: "Tenants", icon: Building2 },
        {
          href: "/admin/platform/template-access",
          label: "Platform template access",
          icon: LayoutTemplate,
        },
        ...corePart1,
        ...(activeTenantId ? [templateOverridesLink] : []),
        ...corePart2,
      ]
    : tenantNavLinks;

  const accent = brand.accentColor ?? "#065f46";

  // Persist collapsed state to localStorage so it sticks across page
  // navigations and reloads. We start expanded on first paint to keep
  // SSR markup stable and flip on mount if the stored preference says
  // so — a brief, acceptable pre-hydration flash.
  const [collapsed, setCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
        if (stored === "1") setCollapsed(true);
      }
    } catch {
      // localStorage may be unavailable (privacy modes); ignore.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      // noop
    }
  }, [collapsed, hydrated]);

  const toggle = () => setCollapsed((v) => !v);
  const navItemClass = (active: boolean) =>
    `flex items-center gap-2 rounded-lg text-sm font-medium transition ${
      collapsed ? "justify-center px-2 py-2" : "px-3 py-2"
    } ${active ? "bg-emerald-800 text-white" : "text-emerald-200 hover:bg-emerald-900/60"}`;

  function handleTenantScopedNav() {
    toast.error("প্রথমে sidebar-এর dropdown থেকে একটি tenant নির্বাচন করুন।");
    router.push("/admin/tenants");
  }

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-emerald-900/30 bg-emerald-950 text-emerald-50 transition-[width] duration-200 ease-in-out ${
        collapsed ? "w-14" : "w-56"
      }`}
      style={{ ["--tenant-accent" as string]: accent }}
      aria-label="Admin navigation"
      data-collapsed={collapsed ? "true" : "false"}
    >
      <div
        className={`flex items-center gap-2 border-b border-emerald-800/50 ${
          collapsed ? "justify-center px-2 py-3" : "justify-between p-4"
        }`}
      >
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-xs uppercase tracking-wider text-emerald-400">
              {isSuperAdmin ? "Sniporder · Platform" : brand.displayName}
            </p>
            <p className="truncate font-semibold text-white">
              {isSuperAdmin ? "Super admin" : role === "tenant_super_admin" ? "Tenant super admin" : "Admin"}
            </p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={toggle}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="rounded-md p-1.5 text-emerald-200 transition hover:bg-emerald-900/60 hover:text-white"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {!collapsed && isSuperAdmin && tenantsForPicker ? (
        <TenantPicker tenants={tenantsForPicker} activeTenantId={activeTenantId} />
      ) : null}

      {!collapsed && activeTenantId && isSuperAdmin ? (
        <p className="mx-3 mb-2 rounded bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-200">
          Impersonating tenant
        </p>
      ) : null}

      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          const needsTenant = isSuperAdmin && !activeTenantId && TENANT_SCOPED_HREFS.has(href);
          const className = navItemClass(active);

          if (needsTenant) {
            return (
              <button
                key={href}
                type="button"
                onClick={() => handleTenantScopedNav()}
                title={collapsed ? label : "Select a tenant first"}
                aria-label={collapsed ? label : undefined}
                className={`w-full text-left ${className}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed ? <span className="truncate">{label}</span> : null}
              </button>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={className}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-emerald-800/50 p-2">
        <Link
          href="/"
          target="_blank"
          title={collapsed ? "View landing" : undefined}
          aria-label={collapsed ? "View landing" : undefined}
          className={navItemClass(false)}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {!collapsed ? <span className="truncate">View landing</span> : null}
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          title={collapsed ? "Sign out" : undefined}
          aria-label={collapsed ? "Sign out" : undefined}
          className={`flex w-full items-center gap-2 rounded-lg text-sm text-amber-200/90 transition hover:bg-emerald-900/60 ${
            collapsed ? "justify-center px-2 py-2" : "px-3 py-2"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed ? <span className="truncate">Sign out</span> : null}
        </button>
      </div>
    </aside>
  );
}
