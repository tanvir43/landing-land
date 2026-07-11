"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import { deleteTenantImageClient } from "@/lib/images/client-delete";
import { getLandingMediaSlotSpec } from "@/lib/landing-media-slot-specs";
import type {
  LandingImageObjectFit,
  LandingImageObjectPosition,
} from "@/lib/landing-image-display";
import type { ImageEditRequest } from "./EditController";

type Props = {
  request: ImageEditRequest;
  /** Null for ephemeral previews with no saved landing page yet. */
  landingPageId: string | null;
  uploadScopedTenantId: string;
  canPurgeTenantImages: boolean;
  patchField: (blockId: string, path: string, value: unknown) => void;
  onClose: () => void;
};

const FIT_OPTIONS: { value: LandingImageObjectFit; label: string }[] = [
  { value: "cover", label: "Fill frame (may crop)" },
  { value: "contain", label: "Show full image (may letterbox)" },
];

const POSITION_OPTIONS: { value: LandingImageObjectPosition; label: string }[] = [
  { value: "center", label: "Center" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

/**
 * Inline image editor launched from the visual canvas. Reuses the tenant
 * upload pipeline (browser compression → `/api/upload` → Cloudinary) and
 * surfaces the slot's recommended dimensions + non-destructive crop
 * (object-fit + focal point). True pixel crop is intentionally out of scope
 * for this pilot.
 */
export function ImageEditorModal({
  request,
  landingPageId,
  uploadScopedTenantId,
  canPurgeTenantImages,
  patchField,
  onClose,
}: Props) {
  const spec = getLandingMediaSlotSpec(request.slot);
  const [fit, setFit] = useState<LandingImageObjectFit | undefined>(request.currentFit);
  const [position, setPosition] = useState<LandingImageObjectPosition | undefined>(
    request.currentPosition,
  );
  const [imageId, setImageId] = useState<string | null>(request.currentImageId);
  const [url, setUrl] = useState<string | null>(request.currentUrl);

  const hasImage = Boolean(url?.trim());

  function applyFit(next: LandingImageObjectFit | undefined) {
    setFit(next);
    if (request.fitPath) patchField(request.blockId, request.fitPath, next);
  }

  function applyPosition(next: LandingImageObjectPosition | undefined) {
    setPosition(next);
    if (request.positionPath) patchField(request.blockId, request.positionPath, next);
  }

  function removeImage() {
    if (imageId && canPurgeTenantImages) {
      void deleteTenantImageClient(imageId);
    }
    patchField(request.blockId, request.urlPath, undefined);
    patchField(request.blockId, request.imageIdPath, undefined);
    if (request.fitPath) patchField(request.blockId, request.fitPath, undefined);
    if (request.positionPath) patchField(request.blockId, request.positionPath, undefined);
    setUrl(null);
    setImageId(null);
    setFit(undefined);
    setPosition(undefined);
  }

  function resetCrop() {
    if (request.fitPath) patchField(request.blockId, request.fitPath, undefined);
    if (request.positionPath) patchField(request.blockId, request.positionPath, undefined);
    setFit(undefined);
    setPosition(undefined);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit image: ${request.label}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">{request.label}</h2>
            <p className="mt-0.5 text-xs text-neutral-500">Replace, crop, or remove this image.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image editor"
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 text-xs text-emerald-900">
            <p className="font-semibold">Recommended for this slot</p>
            <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="flex justify-between">
                <dt className="text-emerald-700">Aspect</dt>
                <dd className="font-medium">{spec.aspectLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-emerald-700">Ideal</dt>
                <dd className="font-medium">
                  {spec.idealWidth}×{spec.idealHeight}px
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-emerald-700">Minimum</dt>
                <dd className="font-medium">
                  {spec.minWidth}×{spec.minHeight}px
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-emerald-700">Max size</dt>
                <dd className="font-medium">≤ {spec.suggestedMaxKb}KB</dd>
              </div>
            </dl>
            <p className="mt-1.5 text-emerald-800">{spec.note}</p>
          </div>

          <ImageUploadZone
            context="page"
            landingPageId={landingPageId}
            scopedTenantId={uploadScopedTenantId}
            previousImageId={imageId}
            previewUrl={url}
            deletePreviousAfterReplace={canPurgeTenantImages}
            chooseLabel={hasImage ? "Replace image" : "Upload image"}
            onRemoveImage={hasImage ? removeImage : undefined}
            onUploaded={(result) => {
              patchField(request.blockId, request.urlPath, result.url);
              patchField(request.blockId, request.imageIdPath, result.imageId);
              setUrl(result.url);
              setImageId(result.imageId);
            }}
          />

          {hasImage ? (
            <div className="space-y-2 rounded-lg border border-neutral-200 px-3 py-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-neutral-700">Crop &amp; focal point</p>
                <button
                  type="button"
                  onClick={resetCrop}
                  className="text-xs font-medium text-emerald-700 hover:underline"
                >
                  Reset crop
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-neutral-600">
                    Photo in frame
                  </span>
                  <select
                    className="w-full rounded border border-neutral-300 px-2 py-1.5 text-sm"
                    value={fit ?? "cover"}
                    onChange={(e) => {
                      const v = e.target.value as LandingImageObjectFit;
                      applyFit(v === "cover" ? undefined : v);
                    }}
                  >
                    {FIT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-neutral-600">
                    Focal point
                  </span>
                  <select
                    className="w-full rounded border border-neutral-300 px-2 py-1.5 text-sm"
                    value={position ?? "center"}
                    onChange={(e) => {
                      const v = e.target.value as LandingImageObjectPosition;
                      applyPosition(v === "center" ? undefined : v);
                    }}
                  >
                    {POSITION_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
