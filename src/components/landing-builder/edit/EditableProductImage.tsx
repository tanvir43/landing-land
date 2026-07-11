"use client";

import { ImagePlus } from "lucide-react";

import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import { useEditController } from "./EditController";

type Props = {
  src?: string | null;
  alt?: string;
  className?: string;
  wrapperClassName?: string;
};

/**
 * Checkout / hero product thumbnail that opens the product editor in template
 * preview mode, or renders a plain slot on live pages.
 */
export function EditableProductImage({
  src,
  alt = "",
  className,
  wrapperClassName,
}: Props) {
  const ctrl = useEditController();
  const hasImage = Boolean(typeof src === "string" && src.trim());

  const image = (
    <LandingMediaSlot
      slot="checkout.productThumb"
      src={src}
      alt={alt}
      className={className}
    />
  );

  if (!ctrl?.openProductEditor) return image;

  return (
    <button
      type="button"
      className={`group/product relative cursor-pointer text-left${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
      aria-label={hasImage ? "Replace product photo" : "Add product photo"}
      title={hasImage ? "Replace product photo" : "Add product photo"}
      onClick={(e) => {
        e.stopPropagation();
        ctrl.openProductEditor?.();
      }}
    >
      {image}
      <span
        className={`pointer-events-none absolute inset-0 z-[7] flex items-center justify-center rounded-[inherit] transition ${
          hasImage
            ? "bg-neutral-900/0 opacity-0 ring-1 ring-inset ring-transparent group-hover/product:bg-neutral-900/35 group-hover/product:opacity-100 group-hover/product:ring-emerald-400/80"
            : "bg-neutral-900/10 opacity-100 ring-1 ring-dashed ring-inset ring-emerald-500/70"
        }`}
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-neutral-800 shadow">
          <ImagePlus className="h-3 w-3 shrink-0" />
          {hasImage ? "Change photo" : "Add photo"}
        </span>
      </span>
    </button>
  );
}
