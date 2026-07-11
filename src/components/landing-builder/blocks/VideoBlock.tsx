"use client";

import { Video as VideoIcon } from "lucide-react";

import type { LandingBlock } from "@/lib/landing-blocks";
import { toVideoEmbedSrc } from "@/lib/video-embed";
import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";

export function VideoBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "video" }>;
}) {
  const ctrl = useEditController();
  const editing = Boolean(ctrl);

  const url = block.videoUrl?.trim() || "";
  const embedSrc = toVideoEmbedSrc(url);
  const isFile = Boolean(url) && !embedSrc;

  function openEditor() {
    ctrl?.openVideoEditor?.({
      blockId: block.id,
      label: "Video",
      urlPath: "videoUrl",
      assetIdPath: "videoTenantImageId",
      currentUrl: block.videoUrl ?? null,
      currentAssetId: block.videoTenantImageId ?? null,
    });
  }

  return (
    <section className="mx-auto min-w-0 max-w-4xl px-4 py-12">
      {(block.heading ?? "").length || editing ? (
        <EditableText
          as="h2"
          blockId={block.id}
          path="heading"
          value={block.heading}
          hideWhenEmpty={!editing}
          placeholder="Section heading"
          ariaLabel="Video heading"
          className="break-words text-center font-bengali text-2xl font-bold text-[var(--lp-text)] sm:text-3xl"
        />
      ) : null}
      {(block.body ?? "").length || editing ? (
        <EditableText
          as="p"
          blockId={block.id}
          path="body"
          value={block.body}
          hideWhenEmpty={!editing}
          multiline
          placeholder="Supporting text (optional)"
          ariaLabel="Video body"
          className="mx-auto mt-3 max-w-2xl break-words text-center text-[var(--lp-muted)]"
        />
      ) : null}

      <div className="mx-auto mt-6 max-w-3xl">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
          {embedSrc ? (
            <iframe
              src={embedSrc}
              title={block.heading?.trim() || "Video"}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : isFile ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption -- user-provided marketing video; captions optional
            <video
              key={url}
              src={url}
              controls
              playsInline
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/70">
              <VideoIcon className="h-8 w-8" />
              <p className="text-sm">
                {editing ? "Click “Edit video” to add a video" : "No video added yet"}
              </p>
            </div>
          )}
        </div>

        {editing ? (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800"
            >
              <VideoIcon className="h-3.5 w-3.5" />
              {url ? "Edit / replace video" : "Edit video"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
