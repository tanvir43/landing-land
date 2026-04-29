"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

export function OrderQuickStatus({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  async function save() {
    if (status === currentStatus) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success("Status updated");
      router.refresh();
    } catch {
      toast.error("Could not update");
      setStatus(currentStatus);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="max-w-[8.5rem] rounded border border-neutral-200 bg-white px-1.5 py-1 text-xs capitalize"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={loading || status === currentStatus}
        onClick={() => void save()}
        className="rounded bg-emerald-700 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-40"
      >
        {loading ? "…" : "OK"}
      </button>
    </div>
  );
}
