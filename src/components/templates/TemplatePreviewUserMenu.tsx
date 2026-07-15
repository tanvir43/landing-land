"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LayoutDashboard, LogOut } from "lucide-react";

function userInitial(name?: string | null, email?: string | null): string {
  const src = (name || email || "?").trim();
  return src.charAt(0).toUpperCase();
}

const menuBtn =
  "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.98]";

export function TemplatePreviewUserMenu({ callbackUrl }: { callbackUrl: string }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-8 w-24 animate-pulse rounded-lg bg-neutral-100" aria-hidden />
    );
  }

  if (session?.user) {
    const name = session.user.name || "Account";
    const email = session.user.email || "";

    return (
      <div className="flex items-center gap-2">
        <div className="flex max-w-[14rem] items-center gap-2 rounded-lg border border-neutral-200/80 bg-neutral-50/80 px-2 py-1 sm:max-w-xs">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#059669] text-sm font-bold text-white shadow-sm"
            aria-hidden
          >
            {userInitial(name, email)}
          </div>
          <div className="min-w-0 hidden sm:block">
            <p className="truncate text-xs font-semibold text-neutral-900">{name}</p>
            <p className="truncate text-[11px] text-neutral-500">{email}</p>
          </div>
        </div>
        <Link
          href="/admin"
          className={`${menuBtn} border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50`}
          title="Dashboard"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Dashboard</span>
        </Link>
        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: `/admin/login?callbackUrl=${encodeURIComponent(callbackUrl)}` })}
          className={`${menuBtn} border-neutral-200 text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700`}
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Sign out</span>
        </button>
      </div>
    );
  }

  const loginHref = `/admin/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const signupHref = `/admin/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <div className="flex items-center gap-2">
      <Link
        href={loginHref}
        className={`${menuBtn} border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50`}
      >
        Sign in
      </Link>
      <Link href={signupHref} className="so-btn-primary px-3 py-1.5 text-xs">
        Sign up
      </Link>
    </div>
  );
}
