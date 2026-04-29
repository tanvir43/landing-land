"use client";

import Link from "next/link";

const tabs = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrderStatusTabs({ current }: { current: string }) {
  const active = current || "all";
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const href = t.value === "all" ? "/admin/orders" : `/admin/orders?status=${t.value}`;
        const isOn = active === t.value;
        return (
          <Link
            key={t.value}
            href={href}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              isOn
                ? "bg-emerald-800 text-white"
                : "bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-50"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
