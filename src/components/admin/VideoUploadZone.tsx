"use client";

import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";

import type { TenantUploadApiError, TenantUploadApiSuccess } from "@/lib/api/upload-types";
import { deleteTenantImageClient } from "@/lib/images/client-delete";

type Props = {
  /** Required for `page` uploads when organizing Cloudinary folders. */
  landingPageId?: string | null;
  /** super_admin + new entity: active admin tenant from server. */
  scopedTenantId?: string | null;
  /** When replacing, delete this asset after a successful new upload. */
  previousImageId?: string | null;
  previewUrl?: string | null;
  onUploaded: (result: TenantUploadApiSuccess) => void;
  /** Clears the current video in the parent. Shown when `previewUrl` is set. */
  onRemoveVideo?: () => void;
  disabled?: boolean;
  chooseLabel?: string;
  className?: string;
  /** When false, replacing a video keeps the old Cloudinary row (no DELETE). */
  deletePreviousAfterReplace?: boolean;
};

const ACCEPT = "video/mp4,video/webm,video/quicktime";

function uploadWithProgress(
  formData: FormData,
  onProgress: (pct: number) => void,
): Promise<TenantUploadApiSuccess> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((100 * e.loaded) / e.total));
      }
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText) as TenantUploadApiSuccess & TenantUploadApiError;
        if (xhr.status >= 200 && xhr.status < 300 && "url" in body && body.imageId) {
          resolve(body as TenantUploadApiSuccess);
          return;
        }
        reject(new Error(body.error ?? `Upload failed (${xhr.status})`));
      } catch {
        reject(new Error("Invalid server response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(formData);
  });
}

/**
 * Video counterpart to `ImageUploadZone`. Streams the raw file to `/api/upload`
 * with `kind=video` (no browser compression) and reports progress. On success
 * the parent stores the returned delivery URL + Cloudinary asset id.
 */
export function VideoUploadZone({
  landingPageId,
  scopedTenantId,
  previousImageId,
  previewUrl,
  onUploaded,
  onRemoveVideo,
  disabled,
  chooseLabel = "Upload video",
  className = "",
  deletePreviousAfterReplace = true,
}: Props) {
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const runUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("video/")) {
        toast.error("Choose a video file (MP4, WebM, or MOV)");
        return;
      }
      setBusy(true);
      setProgress(0);
      const oldId = previousImageId;
      try {
        const fd = new FormData();
        fd.append("file", file, file.name || "video");
        fd.append("context", "page");
        fd.append("kind", "video");
        if (landingPageId) fd.append("landingPageId", landingPageId);
        if (scopedTenantId) fd.append("scopedTenantId", scopedTenantId);

        const result = await uploadWithProgress(fd, setProgress);
        if (oldId && deletePreviousAfterReplace) {
          void deleteTenantImageClient(oldId).then((ok) => {
            if (!ok) console.warn("[VideoUploadZone] failed to delete previous asset", oldId);
          });
        }
        onUploaded(result);
        toast.success("Video uploaded");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setBusy(false);
        setProgress(null);
      }
    },
    [landingPageId, scopedTenantId, previousImageId, onUploaded, deletePreviousAfterReplace],
  );

  const onPick = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    void runUpload(file);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {previewUrl ? (
        <div className="space-y-1.5">
          <div className="relative mb-1 overflow-hidden rounded-lg border border-neutral-200 bg-black">
            <video
              key={previewUrl}
              src={previewUrl}
              controls
              playsInline
              className="max-h-48 w-full"
            />
          </div>
          {onRemoveVideo ? (
            <button
              type="button"
              onClick={() => onRemoveVideo()}
              disabled={disabled || busy}
              className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
            >
              Remove video
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (disabled || busy) return;
          onPick(e.dataTransfer.files);
        }}
        className={`rounded-lg border-2 border-dashed px-3 py-3 transition sm:px-4 ${
          drag ? "border-emerald-500 bg-emerald-50/70" : "border-neutral-300 bg-neutral-50/80"
        } ${disabled ? "opacity-60" : ""}`}
      >
        <p className="whitespace-pre-line text-xs leading-snug text-neutral-600">
          MP4, WebM, or MOV — uploaded directly (no browser compression).
        </p>
        {progress !== null ? (
          <div className="mt-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-neutral-500">{busy ? `${progress}%` : ""}</p>
          </div>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            disabled={disabled || busy}
            onChange={(e) => {
              onPick(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex cursor-pointer items-center rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {busy ? "Uploading…" : chooseLabel}
          </button>
          <span className="text-xs text-neutral-500">or drag and drop</span>
        </div>
      </div>
    </div>
  );
}
