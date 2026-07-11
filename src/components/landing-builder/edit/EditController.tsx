"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { LandingBlock, LandingBlockType } from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import type { LandingProduct } from "@/components/landing/types";
import type {
  LandingImageObjectFit,
  LandingImageObjectPosition,
} from "@/lib/landing-image-display";
import type { LandingMediaSlotId } from "@/lib/landing-media-slots";

/**
 * Describes an image slot the visual editor can edit inline. Bound by
 * `EditableMediaSlot` and consumed by the image editor popover so it can
 * upload/replace/remove/reset and tweak fit + focal for that exact field.
 */
export type ImageEditRequest = {
  blockId: string;
  slot: LandingMediaSlotId;
  /** Human label, e.g. "Hero banner". */
  label: string;
  /** Dotted path to the URL field (e.g. `bannerUrl`, `items.2.imageUrl`). */
  urlPath: string;
  /** Dotted path to the Cloudinary asset id field (for cleanup). */
  imageIdPath: string;
  /** Optional dotted paths for non-destructive crop (object-fit / focal). */
  fitPath?: string;
  positionPath?: string;
  currentUrl: string | null;
  currentImageId: string | null;
  currentFit?: LandingImageObjectFit;
  currentPosition?: LandingImageObjectPosition;
};

/**
 * Describes a video slot the visual editor can edit inline. Consumed by the
 * video editor modal so it can upload a file, paste a YouTube/Vimeo link, or
 * remove the current video for that exact field.
 */
export type VideoEditRequest = {
  blockId: string;
  /** Human label, e.g. "Video". */
  label: string;
  /** Dotted path to the URL field (e.g. `videoUrl`). */
  urlPath: string;
  /** Dotted path to the Cloudinary asset id field (for cleanup). */
  assetIdPath: string;
  currentUrl: string | null;
  currentAssetId: string | null;
};

/**
 * Editing surface exposed to the live preview when it is rendered inside
 * the admin editor. Public landing pages render with no provider, so
 * `useEditController()` returns `null` and every editable primitive falls
 * back to plain, read-only output (zero behavior change on live pages).
 */
export type EditControllerValue = {
  /** Immutably write a single field on a block (dotted path). */
  patchField: (blockId: string, path: string, value: unknown) => void;
  /** Read the current block (for reading style overrides, item counts, etc.). */
  getBlock: (blockId: string) => LandingBlock | undefined;
  /** All blocks in order (e.g. for the section-nav target picker). */
  listBlocks: () => LandingBlock[];
  /** Set (or clear when 1) the font-size multiplier for a field path. */
  setFontScale: (blockId: string, fieldPath: string, scale: number) => void;
  /** Append a default-shaped item to the array at `arrayPath` on a block. */
  addArrayItem: (blockId: string, arrayPath: string, item: unknown) => void;
  /** Remove the item at `index` from the array at `arrayPath` on a block. */
  removeArrayItem: (blockId: string, arrayPath: string, index: number) => void;
  /** Currently selected block (drives canvas highlight + drawer focus). */
  selectedBlockId: string | null;
  selectBlock: (blockId: string | null) => void;
  /** Open the settings drawer focused on this block's fields. */
  openBlockSettings: (blockId: string) => void;
  moveBlock: (blockId: string, dir: -1 | 1) => void;
  removeBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  insertBlockAfter: (blockId: string, type: LandingBlockType) => void;
  openImageEditor: (req: ImageEditRequest) => void;
  /** Open the inline video editor (upload file / paste link / remove). */
  openVideoEditor?: (req: VideoEditRequest) => void;
  /** Live page settings (footer, etc.) + writer, when the editor supports it. */
  settings?: LandingSettings | null;
  patchSettings?: (path: string, value: unknown) => void;
  /** Template preview: product shown in checkout / sticky bars. */
  product?: LandingProduct;
  patchProduct?: (path: string, value: unknown) => void;
  openProductEditor?: () => void;
  /** Hide/show the sticky WhatsApp / announcement top bar. */
  topBarHidden?: boolean;
  setTopBarHidden?: (hidden: boolean) => void;
  /** Patch announcement bar fields (text, labels) during inline edit. */
  patchAnnouncement?: (path: string, value: unknown) => void;
};

const EditControllerContext = createContext<EditControllerValue | null>(null);

export function EditControllerProvider({
  value,
  children,
}: {
  value: EditControllerValue;
  children: ReactNode;
}) {
  return (
    <EditControllerContext.Provider value={value}>
      {children}
    </EditControllerContext.Provider>
  );
}

/** Returns the active edit controller, or `null` outside the admin editor. */
export function useEditController(): EditControllerValue | null {
  return useContext(EditControllerContext);
}
