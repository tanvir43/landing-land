"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ChangeEvent } from "react";
import toast from "react-hot-toast";

type TenantOption = { id: string; name: string; slug: string };

export function TenantPicker({
  tenants,
  activeTenantId,
}: {
  tenants: TenantOption[];
  activeTenantId: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function onChange(e: ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    try {
      if (next === "") {
        const res = await fetch("/api/tenants/active", { method: "DELETE" });
        if (!res.ok) throw new Error();
        toast.success("Exited impersonation");
      } else {
        const res = await fetch("/api/tenants/active", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tenantId: next }),
        });
        if (!res.ok) throw new Error();
        toast.success("Switched tenant");
      }
      startTransition(() => {
        router.refresh();
      });
    } catch {
      toast.error("Could not switch tenant");
    }
  }

  return (
    <div className="px-3 pb-2">
      <label className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
        Viewing as tenant
      </label>
      <select
        value={activeTenantId ?? ""}
        onChange={onChange}
        disabled={pending}
        className="mt-1 w-full rounded-md border border-emerald-800 bg-emerald-900 px-2 py-1.5 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none disabled:opacity-60"
      >
        <option value="">— Platform view —</option>
        {tenants.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name} ({t.slug})
          </option>
        ))}
      </select>
    </div>
  );
}
