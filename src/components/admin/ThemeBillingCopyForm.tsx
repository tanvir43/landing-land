"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, RotateCcw, Save } from "lucide-react";

import {
  DEFAULT_THEME_BILLING_COPY,
  type ThemeBillingCopy,
} from "@/lib/template-billing-copy";
import { readResponseJson } from "@/lib/read-response-json";

const FIELD_META: {
  key: keyof ThemeBillingCopy;
  label: string;
  hint?: string;
  multiline?: boolean;
}[] = [
  { key: "expiredBadgeLabel", label: "Expired badge (gallery card)" },
  { key: "inactiveBadgeLabel", label: "Inactive badge (gallery card)" },
  {
    key: "yourThemesIntro",
    label: "Your Themes page intro",
    multiline: true,
  },
  { key: "renewModalEyebrow", label: "Renew modal — eyebrow" },
  { key: "renewModalExpiredTitle", label: "Renew modal — alert title", multiline: true },
  { key: "renewModalExpiredBody", label: "Renew modal — alert body", multiline: true },
  { key: "renewModalAccessLine", label: "Renew modal — access bullet" },
  { key: "renewModalCta", label: "Renew modal — CTA button" },
  { key: "renewModalBusy", label: "Renew modal — loading text" },
  { key: "renewSuccessToast", label: "Renew success toast" },
  { key: "renewStubNote", label: "Renew modal — payment stub note", multiline: true },
  {
    key: "videoUploadPremiumMessage",
    label: "Video upload premium gate message",
    multiline: true,
  },
  { key: "subscriptionPeriodLabel", label: "Subscription period label (e.g. ১ মাস)" },
];

export function ThemeBillingCopyForm() {
  const [copy, setCopy] = useState<ThemeBillingCopy>(DEFAULT_THEME_BILLING_COPY);
  const [defaults, setDefaults] = useState<ThemeBillingCopy>(DEFAULT_THEME_BILLING_COPY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/platform/theme-billing-copy", { credentials: "include" });
      const data = await readResponseJson<{
        copy?: ThemeBillingCopy;
        defaults?: ThemeBillingCopy;
        error?: string;
      }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to load copy");
      setCopy(data.copy ?? DEFAULT_THEME_BILLING_COPY);
      setDefaults(data.defaults ?? DEFAULT_THEME_BILLING_COPY);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/platform/theme-billing-copy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ copy }),
      });
      const data = await readResponseJson<{ copy?: ThemeBillingCopy; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (data.copy) setCopy(data.copy);
      toast.success("Theme billing copy saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function resetField(key: keyof ThemeBillingCopy) {
    setCopy((prev) => ({ ...prev, [key]: defaults[key] }));
  }

  function resetAll() {
    setCopy({ ...defaults });
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-8 text-sm text-neutral-600">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading billing copy…
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">Theme billing copy</h2>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">
            Edit expiry, renew, and premium-gate text shown to tenants on Your Themes and in the
            renew modal.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset all to defaults
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save copy
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {FIELD_META.map(({ key, label, hint, multiline }) => (
          <label key={key} className="block space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-neutral-800">{label}</span>
              <button
                type="button"
                onClick={() => resetField(key)}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                Reset
              </button>
            </div>
            {multiline ? (
              <textarea
                rows={3}
                value={copy[key]}
                onChange={(e) => setCopy((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            ) : (
              <input
                type="text"
                value={copy[key]}
                onChange={(e) => setCopy((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            )}
            {hint ? <p className="text-xs text-neutral-500">{hint}</p> : null}
          </label>
        ))}
      </div>
    </section>
  );
}
