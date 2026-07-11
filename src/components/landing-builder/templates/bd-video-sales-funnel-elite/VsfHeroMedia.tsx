"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, Video as VideoIcon } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { EditableMediaSlot } from "@/components/landing-builder/edit/EditableMediaSlot";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import { toVideoEmbedSrc } from "@/lib/video-embed";
import type { LandingImageObjectFit, LandingImageObjectPosition } from "@/lib/landing-image-display";
import { vsfCtaPlay, vsfFilmGrain, vsfScanline } from "./vsf-layout";
import { vsfEmbedWithAutoplay } from "./vsf-utils";

type Props = {
  blockId: string;
  bannerUrl?: string | null;
  bannerTenantImageId?: string | null;
  videoEnabled?: boolean;
  videoUrl?: string;
  priority?: boolean;
  objectFit?: LandingImageObjectFit;
  objectPosition?: LandingImageObjectPosition;
  compact?: boolean;
  playLabel: string;
  /** Editor drag-resize height for the hero banner / video frame. */
  stretchH?: number;
};

/**
 * Video-first hero media — poster + tap-to-play embed (autoplay-safe).
 * Mobile: 9∶16 reel frame. Desktop: 16∶10 cinematic band.
 */
export function VsfHeroMedia({
  blockId,
  bannerUrl,
  bannerTenantImageId,
  videoEnabled,
  videoUrl,
  priority,
  objectFit,
  objectPosition,
  compact,
  playLabel,
  stretchH,
}: Props) {
  const reduced = useReducedMotion();
  const ctrl = useEditController();
  const editing = Boolean(ctrl);
  const bannerStyle = stretchH ? { height: `${stretchH}px` } : undefined;
  const bannerSlotClass = stretchH
    ? "w-full h-full !aspect-auto !max-h-none"
    : "w-full";
  const embedBase =
    videoEnabled === true ? toVideoEmbedSrc(videoUrl) : null;
  const [playing, setPlaying] = useState(false);
  const [embedSrc, setEmbedSrc] = useState<string | null>(null);

  useEffect(() => {
    setPlaying(false);
    setEmbedSrc(null);
  }, [embedBase]);

  const startPlay = useCallback(() => {
    if (editing) {
      ctrl?.openVideoEditor?.({
        blockId,
        label: "Hero video",
        urlPath: "videoUrl",
        assetIdPath: "videoTenantImageId",
        currentUrl: videoUrl ?? null,
        currentAssetId: null,
      });
      return;
    }
    if (!embedBase) return;
    setEmbedSrc(vsfEmbedWithAutoplay(embedBase));
    setPlaying(true);
  }, [editing, ctrl, blockId, videoUrl, embedBase]);

  const showVideo = playing && embedSrc && !editing;

  return (
    <div
      className={`relative w-full min-w-0 overflow-hidden rounded-[28px] border-2 border-[color-mix(in_srgb,#38BDF8_35%,#111827)] bg-[#0F172A] shadow-[0_32px_64px_-24px_rgba(56,189,248,0.35),0_20px_40px_-20px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/10 ${
        compact ? "max-w-[min(100%,22rem)] mx-auto" : ""
      }`}
      style={bannerStyle}
      data-lp-hero-banner
    >
      <div className={vsfScanline} aria-hidden />
      <div className={vsfFilmGrain} aria-hidden />

      {showVideo ? (
        <div
          className={
            compact
              ? "relative aspect-[9/16] w-full max-h-[min(78svh,640px)]"
              : "relative aspect-[16/10] w-full max-h-[min(62svh,520px)] sm:aspect-[16/9]"
          }
        >
          <iframe
            src={embedSrc!}
            className="absolute inset-0 h-full w-full"
            title="Product demo video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className={`relative ${stretchH ? "h-full min-h-[12rem]" : ""}`}>
          <EditableMediaSlot
            blockId={blockId}
            slot="vsf.hero.video"
            label="Hero video poster"
            src={bannerUrl}
            alt=""
            priority={priority}
            className={bannerSlotClass}
            wrapperClassName={stretchH ? "h-full" : undefined}
            objectFit={objectFit ?? "cover"}
            objectPosition={objectPosition}
            urlPath="bannerUrl"
            imageIdPath="bannerTenantImageId"
            fitPath="bannerObjectFit"
            positionPath="bannerObjectPosition"
            currentImageId={bannerTenantImageId}
          />
          {(embedBase || editing) && !reduced ? (
            <button
              type="button"
              onClick={startPlay}
              className="absolute inset-0 z-20 flex items-center justify-center bg-[#111827]/25 transition hover:bg-[#111827]/35"
              aria-label={editing ? "Edit hero video" : playLabel}
            >
              <span className={vsfCtaPlay}>
                {editing ? (
                  <VideoIcon className="h-6 w-6" aria-hidden />
                ) : (
                  <Play className="h-6 w-6 fill-current" aria-hidden />
                )}
              </span>
            </button>
          ) : null}
          {!embedBase && videoEnabled && !editing ? (
            <p className="absolute bottom-3 left-3 right-3 z-20 rounded-lg bg-[#111827]/85 px-3 py-2 text-center font-display text-[11px] font-bold uppercase tracking-wide text-[#FACC15]">
              {playLabel}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
