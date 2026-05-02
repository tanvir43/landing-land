"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export function DeleteOrderButton({
  orderId,
  orderCancelled,
  allowDeleteRecords,
}: {
  orderId: string;
  orderCancelled: boolean;
  /** Role-based: tenant super admin or platform super admin. */
  allowDeleteRecords: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!orderCancelled) {
    return (
      <p className="text-xs text-neutral-500">
        Set status to <span className="font-medium">Cancelled</span> to enable permanent delete.
      </p>
    );
  }

  if (!allowDeleteRecords) {
    return (
      <p className="text-xs text-neutral-500">
        Only the tenant super admin or platform admin can permanently delete orders.
      </p>
    );
  }

  async function handleDelete() {
    if (
      !confirm(
        "Permanently delete this cancelled order? This cannot be undone.",
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success("Order deleted");
      router.push("/admin/orders");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={() => void handleDelete()}
      className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {loading ? "Deleting…" : "Delete order permanently"}
    </button>
  );
}
