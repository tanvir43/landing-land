"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export function UnlockPremiumThemesButton({
  tenantId,
  disabled,
  disabledReason,
}: {
  tenantId: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function onClick() {
    if (disabled || submitting) return;
    if (
      !window.confirm(
        "Unlock Premium Themes for BDT 499?\n\nThis is a one-time unlock for your entire tenant.",
      )
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/tenants/${encodeURIComponent(tenantId)}/unlock-premium-themes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmed: true }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data?.error ?? "Failed to unlock premium themes");
      }
      toast.success("Premium themes unlocked");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to unlock premium themes";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || submitting}
        className="rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-amber-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Unlocking…" : "Unlock Premium Themes — BDT 499"}
      </button>
      {disabled && disabledReason ? (
        <p className="text-xs text-neutral-500">{disabledReason}</p>
      ) : null}
    </div>
  );
}
