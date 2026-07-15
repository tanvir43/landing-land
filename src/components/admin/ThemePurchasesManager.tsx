"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, ExternalLink, Loader2, Pencil, RefreshCw, X } from "lucide-react";

import { formatBdtPrice } from "@/lib/template-pricing";
import { readResponseJson } from "@/lib/read-response-json";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";

type PurchaseRow = {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  templateId: string;
  templateName: string;
  previewImage: string | null;
  previewHref: string;
  productPlan: LandingTemplateProductPlan | null;
  price: number | null;
  compareAtPrice: number | null;
  purchasedAt: string;
  expiresAt: string;
  expired: boolean;
  isActive: boolean;
  paymentMethod: string | null;
  paymentTrxId: string | null;
  paymentUpdatedAt: string | null;
};

type EditableField = "productPlan" | "purchasedAt";

const PLAN_LABEL: Record<LandingTemplateProductPlan, string> = {
  regular: "Regular",
  standard: "Standard",
  premium: "Premium",
};

const PLAN_OPTIONS: LandingTemplateProductPlan[] = ["regular", "standard", "premium"];

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ThemePurchasesManager() {
  const [rows, setRows] = useState<PurchaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; field: EditableField } | null>(null);
  const [draftPurchasedAt, setDraftPurchasedAt] = useState("");
  const [draftProductPlan, setDraftProductPlan] = useState<LandingTemplateProductPlan | "">("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/platform/theme-purchases", { credentials: "include" });
      const data = await readResponseJson<{ purchases?: PurchaseRow[]; error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to load purchases");
      setRows(data.purchases ?? []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEditing(row: PurchaseRow, field: EditableField) {
    if (savingId || togglingId) return;
    setEditing({ id: row.id, field });
    if (field === "purchasedAt") {
      setDraftPurchasedAt(toDatetimeLocalValue(row.purchasedAt));
    } else {
      setDraftProductPlan(row.productPlan ?? "");
    }
  }

  function cancelEditing() {
    setEditing(null);
    setDraftPurchasedAt("");
    setDraftProductPlan("");
  }

  async function patchPurchase(
    row: PurchaseRow,
    body: Record<string, unknown>,
    successMessage: string,
  ) {
    if (savingId) return;
    setSavingId(row.id);
    try {
      const res = await fetch(`/api/platform/theme-purchases/${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await readResponseJson<{
        error?: string;
        purchasedAt?: string;
        expiresAt?: string;
        expired?: boolean;
        productPlan?: LandingTemplateProductPlan | null;
        isActive?: boolean;
      }>(res);
      if (!res.ok) throw new Error(data.error || "Update failed");

      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                ...(data.purchasedAt ? { purchasedAt: data.purchasedAt } : {}),
                ...(data.expiresAt ? { expiresAt: data.expiresAt } : {}),
                ...(typeof data.expired === "boolean" ? { expired: data.expired } : {}),
                ...(data.productPlan !== undefined ? { productPlan: data.productPlan } : {}),
                ...(typeof data.isActive === "boolean" ? { isActive: data.isActive } : {}),
              }
            : r,
        ),
      );
      cancelEditing();
      toast.success(successMessage);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSavingId(null);
    }
  }

  async function savePurchasedAt(row: PurchaseRow) {
    if (!draftPurchasedAt.trim()) {
      toast.error("Choose a purchase date and time");
      return;
    }
    const purchasedAt = new Date(draftPurchasedAt);
    if (Number.isNaN(purchasedAt.getTime())) {
      toast.error("Invalid date");
      return;
    }
    await patchPurchase(
      row,
      { purchasedAt: purchasedAt.toISOString() },
      "Purchase date updated",
    );
  }

  async function saveProductPlan(row: PurchaseRow) {
    await patchPurchase(
      row,
      { productPlan: draftProductPlan || null },
      "Plan updated",
    );
  }

  async function toggleActive(row: PurchaseRow) {
    if (togglingId || savingId) return;
    const next = !row.isActive;
    setTogglingId(row.id);
    try {
      const res = await fetch(`/api/platform/theme-purchases/${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: next }),
      });
      const data = await readResponseJson<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Update failed");
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, isActive: next } : r)),
      );
      toast.success(next ? "Theme activated for tenant" : "Theme deactivated for tenant");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    } finally {
      setTogglingId(null);
    }
  }

  const isRowBusy = (rowId: string) => savingId === rowId || togglingId === rowId;

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">Tenant theme purchases</h2>
          <p className="mt-0.5 text-sm text-neutral-600">
            All themes tenants have bought — edit plan or purchase date, and activate or deactivate
            access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading && rows.length === 0 ? (
        <div className="flex items-center gap-2 px-6 py-12 text-sm text-neutral-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading purchases…
        </div>
      ) : rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-neutral-500">
          No theme purchases yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3">Theme</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Purchased</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((row) => {
                const editingPlan = editing?.id === row.id && editing.field === "productPlan";
                const editingPurchased = editing?.id === row.id && editing.field === "purchasedAt";
                const busy = isRowBusy(row.id);

                return (
                  <tr key={row.id} className="align-middle hover:bg-neutral-50/80">
                    <td className="px-4 py-3">
                      <div className="flex min-w-[220px] items-center gap-3">
                        <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                          {row.previewImage ? (
                            <Image
                              src={row.previewImage}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="96px"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-neutral-400">
                              No thumb
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-900">{row.templateName}</p>
                          <Link
                            href={row.previewHref}
                            target="_blank"
                            className="inline-flex items-center gap-0.5 text-xs text-emerald-700 hover:text-emerald-800"
                          >
                            Preview
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-900">{row.tenantName}</p>
                      <p className="text-xs text-neutral-500">{row.tenantSlug}</p>
                    </td>
                    <td className="px-4 py-3">
                      {editingPlan ? (
                        <div className="flex min-w-[140px] items-center gap-1">
                          <select
                            value={draftProductPlan}
                            onChange={(e) =>
                              setDraftProductPlan(e.target.value as LandingTemplateProductPlan | "")
                            }
                            disabled={busy}
                            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800"
                          >
                            <option value="">No plan</option>
                            {PLAN_OPTIONS.map((plan) => (
                              <option key={plan} value={plan}>
                                {PLAN_LABEL[plan]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => void saveProductPlan(row)}
                            disabled={busy}
                            className="rounded p-1 text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
                            title="Save plan"
                          >
                            {savingId === row.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={busy}
                            className="rounded p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-60"
                            title="Cancel"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="group flex items-center gap-1.5">
                          {row.productPlan ? (
                            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                              {PLAN_LABEL[row.productPlan]}
                            </span>
                          ) : (
                            <span className="text-neutral-400">—</span>
                          )}
                          <button
                            type="button"
                            onClick={() => startEditing(row, "productPlan")}
                            disabled={busy || editing !== null}
                            className="rounded p-1 text-neutral-400 opacity-0 transition hover:bg-neutral-100 hover:text-neutral-700 group-hover:opacity-100 disabled:opacity-40"
                            title="Edit plan"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.price != null ? (
                        <div>
                          <span className="font-semibold text-neutral-900">
                            {formatBdtPrice(row.price)}
                          </span>
                          {row.compareAtPrice != null && row.compareAtPrice > row.price ? (
                            <p className="text-xs text-neutral-400 line-through">
                              {formatBdtPrice(row.compareAtPrice)}
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-neutral-500">Free</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {editingPurchased ? (
                        <div className="flex min-w-[220px] flex-col gap-1.5">
                          <input
                            type="datetime-local"
                            value={draftPurchasedAt}
                            onChange={(e) => setDraftPurchasedAt(e.target.value)}
                            disabled={busy}
                            className="w-full rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800"
                          />
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void savePurchasedAt(row)}
                              disabled={busy}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                            >
                              {savingId === row.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={busy}
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-60"
                            >
                              <X className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="group">
                          <div className="flex items-start gap-1.5">
                            <div>
                              <p>{formatDate(row.purchasedAt)}</p>
                              <p className="text-xs text-neutral-400">
                                Expires {formatDate(row.expiresAt)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => startEditing(row, "purchasedAt")}
                              disabled={busy || editing !== null}
                              className="mt-0.5 rounded p-1 text-neutral-400 opacity-0 transition hover:bg-neutral-100 hover:text-neutral-700 group-hover:opacity-100 disabled:opacity-40"
                              title="Edit purchase date"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {row.paymentMethod && row.paymentTrxId ? (
                        <div>
                          <p className="font-medium capitalize text-neutral-800">{row.paymentMethod}</p>
                          <p className="font-mono text-xs text-neutral-500">{row.paymentTrxId}</p>
                        </div>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {row.expired ? (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-100">
                            Expired
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                            Active period
                          </span>
                        )}
                        {!row.isActive ? (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-100">
                            Deactivated
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void toggleActive(row)}
                        disabled={busy}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                          row.isActive
                            ? "border border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                            : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {togglingId === row.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : row.isActive ? (
                          "Deactivate"
                        ) : (
                          "Activate"
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
