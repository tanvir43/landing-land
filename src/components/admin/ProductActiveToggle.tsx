"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

type Payload = {
  name: string;
  nameEn: string;
  description: string;
  images: string[];
  price: number;
  discountPrice: number | null;
  variants: unknown;
  category: string;
  displayOrder: number;
  stock: number;
};

export function ProductActiveToggle({
  productId,
  isActive,
  payload,
}: {
  productId: string;
  isActive: boolean;
  payload: Payload;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          isActive: !isActive,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(!isActive ? "Product is live" : "Product hidden");
      router.refresh();
    } catch {
      toast.error("Could not update");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={toggle}
      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
        isActive
          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
          : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
      }`}
    >
      {loading ? "…" : isActive ? "On" : "Off"}
    </button>
  );
}
