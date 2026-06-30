"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Star } from "lucide-react";

/**
 * Super-admin per-page toggle to add/remove a published landing page from the
 * public Sniporder homepage gallery. Optimistically updates and refreshes.
 */
export function ShowcaseToggleButton({
  tenantSlug,
  landingSlug,
  initialInGallery,
}: {
  tenantSlug: string;
  landingSlug: string;
  initialInGallery: boolean;
}) {
  const router = useRouter();
  const [inGallery, setInGallery] = useState(initialInGallery);
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();

  async function toggle() {
    const next = !inGallery;
    setLoading(true);
    setInGallery(next);
    try {
      const res = await fetch("/api/settings/showcase-gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantSlug, landingSlug, inGallery: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setInGallery(!next);
        toast.error(typeof data.error === "string" ? data.error : "Could not update");
        return;
      }
      toast.success(next ? "Added to homepage gallery" : "Removed from homepage gallery");
      startTransition(() => router.refresh());
    } catch {
      setInGallery(!next);
      toast.error("Could not update");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-pressed={inGallery}
      title={
        inGallery
          ? "Showing on the Sniporder homepage gallery — click to remove"
          : "Add this page to the Sniporder homepage gallery"
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50 ${
        inGallery
          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
          : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-50"
      }`}
    >
      <Star
        className="h-3.5 w-3.5"
        strokeWidth={2}
        fill={inGallery ? "currentColor" : "none"}
      />
      {inGallery ? "On homepage" : "Showcase"}
    </button>
  );
}
