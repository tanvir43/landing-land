"use client";

import { ImagePlus, X } from "lucide-react";

import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";
import type { LandingMediaSlotId } from "@/lib/landing-media-slots";
import type {
  LandingImageObjectFit,
  LandingImageObjectPosition,
} from "@/lib/landing-image-display";
import { getByPath } from "@/lib/landing-block-field-path";
import { deleteTenantImageClient } from "@/lib/images/client-delete";
import { useEditController } from "./EditController";

type Props = {
  blockId: string;
  slot: LandingMediaSlotId;
  /** Human label for the image editor, e.g. "Hero banner". */
  label: string;
  src?: string | null;
  alt: string;
  className?: string;
  /** Applied to the click-to-edit wrapper (edit mode only), e.g. `h-full`. */
  wrapperClassName?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  objectFit?: LandingImageObjectFit;
  objectPosition?: LandingImageObjectPosition;
  /** Dotted paths on the block for the editor to write. */
  urlPath: string;
  imageIdPath: string;
  fitPath?: string;
  positionPath?: string;
  currentImageId?: string | null;
};

/**
 * `LandingMediaSlot` that becomes click-to-edit inside the admin editor.
 * Outside the editor (no controller) it renders the plain slot, so live
 * pages are unchanged.
 */
export function EditableMediaSlot({
  blockId,
  slot,
  label,
  src,
  alt,
  className,
  wrapperClassName,
  priority,
  loading,
  objectFit,
  objectPosition,
  urlPath,
  imageIdPath,
  fitPath,
  positionPath,
  currentImageId,
}: Props) {
  const ctrl = useEditController();

  const image = (
    <LandingMediaSlot
      slot={slot}
      src={src}
      alt={alt}
      className={className}
      priority={priority}
      loading={loading}
      objectFit={objectFit}
      objectPosition={objectPosition}
    />
  );

  if (!ctrl) return image;
  const controller = ctrl;

  const block = controller.getBlock(blockId);
  const storedUrlRaw = block ? getByPath(block, urlPath) : undefined;
  const storedUrl =
    typeof storedUrlRaw === "string" && storedUrlRaw.trim() ? storedUrlRaw.trim() : null;
  const storedIdRaw = block ? getByPath(block, imageIdPath) : undefined;
  const storedImageId =
    typeof storedIdRaw === "string" && storedIdRaw.trim() ? storedIdRaw.trim() : null;
  const hasStoredImage = Boolean(storedUrl || storedImageId);
  const hasDisplayImage = Boolean(typeof src === "string" && src.trim());

  function clearImage(e: React.MouseEvent) {
    e.stopPropagation();
    if (storedImageId) void deleteTenantImageClient(storedImageId);
    controller.patchField(blockId, urlPath, undefined);
    controller.patchField(blockId, imageIdPath, undefined);
    if (fitPath) controller.patchField(blockId, fitPath, undefined);
    if (positionPath) controller.patchField(blockId, positionPath, undefined);
  }

  function openEditor() {
    controller.openImageEditor({
      blockId,
      slot,
      label,
      urlPath,
      imageIdPath,
      fitPath,
      positionPath,
      currentUrl: storedUrl,
      currentImageId: storedImageId ?? currentImageId ?? null,
      currentFit: objectFit,
      currentPosition: objectPosition,
    });
  }

  // Empty slots show a persistent, clearly-clickable affordance so small
  // targets (logos, avatars, thumbnails) are discoverable without hover —
  // filled slots keep the subtle hover-to-replace treatment.
  const overlayClass = hasDisplayImage
    ? "pointer-events-none absolute inset-0 z-[7] flex items-center justify-center rounded-[inherit] bg-neutral-900/0 opacity-0 ring-1 ring-inset ring-transparent transition group-hover/media:bg-neutral-900/35 group-hover/media:opacity-100 group-hover/media:ring-emerald-400/80"
    : "pointer-events-none absolute inset-0 z-[7] flex items-center justify-center rounded-[inherit] bg-neutral-900/10 opacity-100 ring-1 ring-dashed ring-inset ring-emerald-500/70 transition group-hover/media:bg-neutral-900/35 group-hover/media:ring-emerald-500";

  return (
    <div
      className={`group/media relative cursor-pointer${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
      data-lp-editable-media
      role="button"
      tabIndex={0}
      aria-label={hasDisplayImage ? `Replace ${label}` : `Add ${label}`}
      title={hasDisplayImage ? `Replace ${label}` : `Add ${label}`}
      onClick={(e) => {
        e.stopPropagation();
        openEditor();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          openEditor();
        }
      }}
    >
      {image}
      {hasStoredImage ? (
        <button
          type="button"
          title="Remove image"
          aria-label="Remove image"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={clearImage}
          className="absolute right-1.5 top-1.5 z-[8] inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      <div className={overlayClass}>
        <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 truncate rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-neutral-800 shadow">
          <ImagePlus className="h-3 w-3 shrink-0" />
          {hasDisplayImage ? "Replace image" : "Add image"}
        </span>
      </div>
    </div>
  );
}
