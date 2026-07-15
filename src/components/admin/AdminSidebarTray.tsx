"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PanelLeft, X } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

const TRAY_OPEN_STORAGE_KEY = "sniporder.adminSidebarTrayOpen";

type TenantOption = { id: string; name: string; slug: string };

type Props = {
  brand: { displayName: string; accentColor: string | null };
  role: string;
  activeTenantId: string | null;
  tenantsForPicker?: TenantOption[];
  children: ReactNode;
};

export function AdminSidebarTray({
  brand,
  role,
  activeTenantId,
  tenantsForPicker,
  children,
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const skipPathnameCloseRef = useRef(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(TRAY_OPEN_STORAGE_KEY);
      if (stored === "1") setOpen(true);
    } catch {
      // localStorage may be unavailable; ignore.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(TRAY_OPEN_STORAGE_KEY, open ? "1" : "0");
    } catch {
      // noop
    }
  }, [open, hydrated]);

  useEffect(() => {
    if (skipPathnameCloseRef.current) {
      skipPathnameCloseRef.current = false;
      return;
    }
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={open ? "Admin menu বন্ধ করুন" : "Admin menu খুলুন"}
        aria-label={open ? "Admin menu বন্ধ করুন" : "Admin menu খুলুন"}
        aria-expanded={open}
        className="fixed left-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 shadow-lg transition hover:border-neutral-300 hover:bg-neutral-50"
      >
        {open ? <X className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
      </button>

      <div
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] shadow-2xl transition-transform duration-200 ease-out ${
          open ? "translate-x-0" : "pointer-events-none -translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <AdminSidebar
          brand={brand}
          role={role}
          activeTenantId={activeTenantId}
          tenantsForPicker={tenantsForPicker}
          className="h-full min-h-0"
        />
      </div>

      {children}
    </>
  );
}
