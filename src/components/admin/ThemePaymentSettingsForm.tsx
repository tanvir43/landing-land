"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";

import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  type ThemePaymentMethod,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";
import { readResponseJson } from "@/lib/read-response-json";

const METHOD_META: {
  method: ThemePaymentMethod;
  title: string;
  enabledKey: "bkashEnabled" | "nagadEnabled";
  numbersKey: "bkashNumbers" | "nagadNumbers";
  instructionKey: "bkashInstruction" | "nagadInstruction";
  accent: string;
}[] = [
  {
    method: "bkash",
    title: "bKash",
    enabledKey: "bkashEnabled",
    numbersKey: "bkashNumbers",
    instructionKey: "bkashInstruction",
    accent: "bg-[#E2136E]",
  },
  {
    method: "nagad",
    title: "Nagad",
    enabledKey: "nagadEnabled",
    numbersKey: "nagadNumbers",
    instructionKey: "nagadInstruction",
    accent: "bg-[#F6921E]",
  },
];

const COPY_FIELDS: {
  key: keyof Pick<
    ThemePaymentSettings,
    "paymentTitle" | "transactionIdHint" | "confirmUnlockCta" | "confirmRenewCta"
  >;
  label: string;
  multiline?: boolean;
}[] = [
  { key: "paymentTitle", label: "Payment section title" },
  { key: "transactionIdHint", label: "Transaction ID helper text", multiline: true },
  { key: "confirmUnlockCta", label: "Unlock modal — confirm button" },
  { key: "confirmRenewCta", label: "Renew modal — confirm button" },
];

function cloneSettings(src: ThemePaymentSettings): ThemePaymentSettings {
  return {
    ...src,
    bkashNumbers: [...src.bkashNumbers],
    nagadNumbers: [...src.nagadNumbers],
  };
}

export function ThemePaymentSettingsForm() {
  const [settings, setSettings] = useState<ThemePaymentSettings>(() =>
    cloneSettings(DEFAULT_THEME_PAYMENT_SETTINGS),
  );
  const [defaults, setDefaults] = useState<ThemePaymentSettings>(() =>
    cloneSettings(DEFAULT_THEME_PAYMENT_SETTINGS),
  );
  const [draftNumbers, setDraftNumbers] = useState<Record<ThemePaymentMethod, string>>({
    bkash: "",
    nagad: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/platform/theme-payment-settings", { credentials: "include" });
      const data = await readResponseJson<{
        settings?: ThemePaymentSettings;
        defaults?: ThemePaymentSettings;
        error?: string;
      }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to load payment settings");
      setSettings(cloneSettings(data.settings ?? DEFAULT_THEME_PAYMENT_SETTINGS));
      setDefaults(cloneSettings(data.defaults ?? DEFAULT_THEME_PAYMENT_SETTINGS));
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
      const payload: ThemePaymentSettings = {
        ...settings,
        bkashNumbers: settings.bkashNumbers.map((n) => n.trim()).filter(Boolean),
        nagadNumbers: settings.nagadNumbers.map((n) => n.trim()).filter(Boolean),
      };
      payload.bkashNumber = payload.bkashNumbers[0] ?? "";
      payload.nagadNumber = payload.nagadNumbers[0] ?? "";

      const res = await fetch("/api/platform/theme-payment-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ settings: payload }),
      });
      const data = await readResponseJson<{ settings?: ThemePaymentSettings; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (data.settings) setSettings(cloneSettings(data.settings));
      toast.success("Theme payment settings saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function updateNumber(numbersKey: "bkashNumbers" | "nagadNumbers", index: number, value: string) {
    setSettings((prev) => {
      const next = [...prev[numbersKey]];
      next[index] = value;
      return { ...prev, [numbersKey]: next };
    });
  }

  function removeNumber(numbersKey: "bkashNumbers" | "nagadNumbers", index: number) {
    setSettings((prev) => ({
      ...prev,
      [numbersKey]: prev[numbersKey].filter((_, i) => i !== index),
    }));
  }

  function addNumber(method: ThemePaymentMethod, numbersKey: "bkashNumbers" | "nagadNumbers") {
    const value = draftNumbers[method].trim();
    if (!value) {
      toast.error("নম্বর লিখুন");
      return;
    }
    if (settings[numbersKey].includes(value)) {
      toast.error("এই নম্বর ইতিমধ্যে আছে");
      return;
    }
    setSettings((prev) => ({ ...prev, [numbersKey]: [...prev[numbersKey], value] }));
    setDraftNumbers((prev) => ({ ...prev, [method]: "" }));
  }

  function resetMethod(method: (typeof METHOD_META)[number]) {
    setSettings((prev) => ({
      ...prev,
      [method.enabledKey]: defaults[method.enabledKey],
      [method.numbersKey]: [...defaults[method.numbersKey]],
      [method.instructionKey]: defaults[method.instructionKey],
    }));
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-8 text-sm text-neutral-600">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading payment settings…
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">Theme payment (bKash / Nagad)</h2>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">
            Unlock/renew মোডালে কোন পেমেন্ট কার্ড দেখাবে, এবং প্রতিটিতে কোন মোবাইল নম্বর থাকবে — তা এখান
            থেকে চালু/বন্ধ, এডিট, অ্যাড ও রিমুভ করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save settings
        </button>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {METHOD_META.map((meta) => {
          const enabled = settings[meta.enabledKey];
          const numbers = settings[meta.numbersKey];
          return (
            <div
              key={meta.method}
              className={`rounded-2xl border p-4 ${
                enabled ? "border-neutral-200 bg-neutral-50/80" : "border-dashed border-neutral-300 bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-[10px] font-extrabold text-white ${meta.accent}`}
                  >
                    {meta.method === "bkash" ? "bK" : "NG"}
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900">{meta.title}</p>
                    <p className="text-xs text-neutral-500">
                      {enabled
                        ? numbers.length > 0
                          ? `${numbers.length} number${numbers.length > 1 ? "s" : ""}`
                          : "No numbers — card hidden in checkout"
                        : "Disabled — hidden in checkout"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => resetMethod(meta)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                    title="Reset to defaults"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral-800">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, [meta.enabledKey]: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    Show
                  </label>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Mobile numbers
                </p>
                {numbers.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-500">
                    কোনো নম্বর নেই। নিচে অ্যাড করুন।
                  </p>
                ) : (
                  numbers.map((number, index) => (
                    <div key={`${meta.method}-${index}`} className="flex gap-2">
                      <input
                        type="text"
                        inputMode="tel"
                        value={number}
                        onChange={(e) => updateNumber(meta.numbersKey, index, e.target.value)}
                        className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        placeholder="01XXXXXXXXX"
                      />
                      <button
                        type="button"
                        onClick={() => removeNumber(meta.numbersKey, index)}
                        className="inline-flex items-center justify-center rounded-lg border border-neutral-200 bg-white px-2.5 text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        title="Remove number"
                        aria-label={`${meta.title} নম্বর মুছুন`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="tel"
                    value={draftNumbers[meta.method]}
                    onChange={(e) =>
                      setDraftNumbers((prev) => ({ ...prev, [meta.method]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addNumber(meta.method, meta.numbersKey);
                      }
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    placeholder="নতুন নম্বর অ্যাড করুন"
                  />
                  <button
                    type="button"
                    onClick={() => addNumber(meta.method, meta.numbersKey)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
              </div>

              <label className="mt-4 block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Instruction under number
                </span>
                <textarea
                  rows={2}
                  value={settings[meta.instructionKey]}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, [meta.instructionKey]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </label>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {COPY_FIELDS.map(({ key, label, multiline }) => (
          <label key={key} className="block space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-neutral-800">{label}</span>
              <button
                type="button"
                onClick={() => setSettings((prev) => ({ ...prev, [key]: defaults[key] }))}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
            {multiline ? (
              <textarea
                rows={3}
                value={settings[key]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            ) : (
              <input
                type="text"
                value={settings[key]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            )}
          </label>
        ))}
      </div>
    </section>
  );
}
