"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export function DeleteLeadButton({
  leadId,
  allowDelete = true,
}: {
  leadId: string;
  /** When false, destructive delete is hidden (tenant staff). */
  allowDelete?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this lead?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/leads/${leadId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Lead deleted");
      router.refresh();
    } catch {
      toast.error("Could not delete lead");
    } finally {
      setLoading(false);
    }
  }

  if (!allowDelete) {
    return (
      <span className="text-xs text-neutral-400" title="Only the tenant super admin can delete leads">
        —
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={() => void handleDelete()}
      className="rounded border border-red-200 bg-white px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {loading ? "…" : "Delete"}
    </button>
  );
}
