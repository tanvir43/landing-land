import Link from "next/link";

import { MarketingHeader } from "@/components/marketing/MarketingHeader";

type AdminAuthMode = "login" | "signup";

export function AdminAuthShell({
  mode,
  children,
  callbackUrl,
}: {
  mode: AdminAuthMode;
  children: React.ReactNode;
  /** Preserve deep-link after auth (e.g. template preview). */
  callbackUrl?: string;
}) {
  const q =
    callbackUrl && callbackUrl !== "/admin"
      ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "";

  const authSwitch =
    mode === "login"
      ? { href: `/admin/signup${q}`, label: "Sign up" }
      : { href: `/admin/login${q}`, label: "Sign in" };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950">
      <MarketingHeader>
        <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 sm:gap-x-5">
          <Link href="/" className="so-nav-link">
            Home
          </Link>
          <Link href="/templates" className="so-nav-link">
            Templates
          </Link>
          <Link
            href={authSwitch.href}
            className="so-btn-primary px-3.5 py-1.5 text-sm sm:px-4 sm:py-2"
          >
            {authSwitch.label}
          </Link>
        </nav>
      </MarketingHeader>

      <div className="flex flex-1 items-center justify-center p-4">{children}</div>
    </div>
  );
}
