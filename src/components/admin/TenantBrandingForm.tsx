"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";

type Branding = { displayName: string; accentColor: string; logoUrl: string };

export function TenantBrandingForm({
  tenantId,
  slug,
  initial,
}: {
  tenantId: string;
  slug: string;
  initial: Branding;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Branding>(initial);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const branding: Record<string, string> = {};
      if (values.displayName.trim()) branding.displayName = values.displayName.trim();
      if (values.accentColor.trim()) branding.accentColor = values.accentColor.trim();
      if (values.logoUrl.trim()) branding.logoUrl = values.logoUrl.trim();

      const res = await fetch(`/api/tenants/${tenantId}/branding`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branding }),
      });
      if (!res.ok) throw new Error();
      toast.success("Branding saved");
      router.refresh();
    } catch {
      toast.error("Could not save branding");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
      <p className="text-xs text-neutral-500">
        Tenant slug: <span className="font-mono">{slug}</span>
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-700">Display name</span>
          <input
            value={values.displayName}
            onChange={(e) => setValues((v) => ({ ...v, displayName: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-700">Accent color (hex)</span>
          <div className="mt-1 flex items-center gap-2">
            <input
              value={values.accentColor}
              onChange={(e) => setValues((v) => ({ ...v, accentColor: e.target.value }))}
              placeholder="#065f46"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
            />
            <span
              className="h-9 w-9 shrink-0 rounded-lg border border-neutral-200"
              style={{ backgroundColor: values.accentColor || "transparent" }}
            />
          </div>
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="text-neutral-700">Logo URL</span>
          <input
            value={values.logoUrl}
            onChange={(e) => setValues((v) => ({ ...v, logoUrl: e.target.value }))}
            placeholder="https://…/logo.png"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="mt-6 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save branding"}
      </button>
    </form>
  );
}
