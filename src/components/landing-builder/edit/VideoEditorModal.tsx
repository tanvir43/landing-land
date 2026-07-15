"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { VideoUploadZone } from "@/components/admin/VideoUploadZone";
import { deleteTenantImageClient } from "@/lib/images/client-delete";
import { toVideoEmbedSrc } from "@/lib/video-embed";
import type { VideoEditRequest } from "./EditController";

type Props = {
  request: VideoEditRequest;
  /** Null for ephemeral previews with no saved landing page yet. */
  landingPageId: string | null;
  uploadScopedTenantId: string;
  canPurgeTenantImages: boolean;
  patchField: (blockId: string, path: string, value: unknown) => void;
  /**
   * Optional premium gate for file uploads. When present and `locked` is true,
   * the user can still paste a YouTube/Vimeo link but cannot upload a file.
   */
  premiumUploadGate?: {
    locked: boolean;
    onUpgrade: () => void;
    message?: string;
  };
  onClose: () => void;
};

/**
 * Inline video editor launched from the visual canvas. Supports two sources:
 * a pasted YouTube/Vimeo link (embedded) or an uploaded video file (streamed
 * through the tenant upload pipeline → Cloudinary and played natively).
 */
export function VideoEditorModal({
  request,
  landingPageId,
  uploadScopedTenantId,
  canPurgeTenantImages,
  patchField,
  premiumUploadGate,
  onClose,
}: Props) {
  const [url, setUrl] = useState<string | null>(request.currentUrl);
  const [assetId, setAssetId] = useState<string | null>(request.currentAssetId);
  const [linkDraft, setLinkDraft] = useState(request.currentAssetId ? "" : request.currentUrl ?? "");

  const hasVideo = Boolean(url?.trim());
  const embedSrc = toVideoEmbedSrc(url);
  const isFile = Boolean(assetId) || (hasVideo && !embedSrc);
  const uploadLocked = Boolean(premiumUploadGate?.locked);

  function applyLink(next: string) {
    const trimmed = next.trim();
    // Switching to an external link drops any previously uploaded asset ref
    // so it can be cleaned up and the block renders the embed instead.
    if (assetId && canPurgeTenantImages) void deleteTenantImageClient(assetId);
    patchField(request.blockId, request.urlPath, trimmed || undefined);
    patchField(request.blockId, request.assetIdPath, undefined);
    setUrl(trimmed || null);
    setAssetId(null);
  }

  function removeVideo() {
    if (assetId && canPurgeTenantImages) void deleteTenantImageClient(assetId);
    patchField(request.blockId, request.urlPath, undefined);
    patchField(request.blockId, request.assetIdPath, undefined);
    setUrl(null);
    setAssetId(null);
    setLinkDraft("");
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit video: ${request.label}`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">{request.label}</h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Upload a video file or paste a YouTube / Vimeo link.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video editor"
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {hasVideo ? (
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-black">
              {embedSrc ? (
                <div className="relative aspect-video w-full">
                  <iframe
                    src={embedSrc}
                    title="Video preview"
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : isFile ? (
                <video src={url ?? undefined} controls playsInline className="max-h-56 w-full" />
              ) : (
                <p className="px-3 py-6 text-center text-xs text-white/80">
                  Link could not be embedded. Use a standard YouTube or Vimeo URL.
                </p>
              )}
            </div>
          ) : null}

          <div>
            <span className="mb-1 block text-xs font-semibold text-neutral-700">
              Upload a video file
            </span>
            {uploadLocked ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-950">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                  Premium feature
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                  {premiumUploadGate?.message ??
                    "Device থেকে ভিডিও upload করতে Premium plan লাগবে।"}
                </p>
                <button
                  type="button"
                  onClick={() => premiumUploadGate?.onUpgrade()}
                  className="mt-2 inline-flex items-center justify-center rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-950"
                >
                  Upgrade to Premium
                </button>
              </div>
            ) : (
              <VideoUploadZone
                landingPageId={landingPageId}
                scopedTenantId={uploadScopedTenantId}
                previousImageId={assetId}
                previewUrl={isFile ? url : null}
                deletePreviousAfterReplace={canPurgeTenantImages}
                chooseLabel={isFile ? "Replace video" : "Upload video"}
                onRemoveVideo={hasVideo ? removeVideo : undefined}
                onUploaded={(result) => {
                  patchField(request.blockId, request.urlPath, result.url);
                  patchField(request.blockId, request.assetIdPath, result.imageId);
                  setUrl(result.url);
                  setAssetId(result.imageId);
                  setLinkDraft("");
                }}
              />
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-neutral-200" />
            <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">or</span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <div>
            <span className="mb-1 block text-xs font-semibold text-neutral-700">
              Paste a YouTube / Vimeo link
            </span>
            <div className="flex gap-2">
              <input
                className="w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-xs"
                placeholder="https://www.youtube.com/watch?v=… or Vimeo URL"
                value={linkDraft}
                onChange={(e) => setLinkDraft(e.target.value)}
                onBlur={() => {
                  if (linkDraft.trim()) applyLink(linkDraft);
                }}
              />
              <button
                type="button"
                onClick={() => applyLink(linkDraft)}
                disabled={!linkDraft.trim()}
                className="shrink-0 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-900 disabled:opacity-40"
              >
                Use link
              </button>
            </div>
          </div>

          {hasVideo ? (
            <button
              type="button"
              onClick={removeVideo}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove video
            </button>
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
