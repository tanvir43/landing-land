"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import type { LandingProduct } from "@/components/landing/types";
import {
  ALLOWED_TYPES,
  type HeroLayoutMode,
  type HeroOverlayStrength,
  type LandingImageObjectFit,
  type LandingImageObjectPosition,
  type LandingBlock,
  type LandingBlockType,
  type ImageTextItem,
  type SectionNavItem,
  type LandingSeo,
  type LandingTheme,
  type LandingTracking,
  type AnnouncementBar,
  type AnnouncementBarEditorState,
  announcementBarEditorStateFromParsed,
  announcementBarForPreview,
  serializeAnnouncementBar,
  createEmptyBlock,
  parseBlocks,
  parseSeo,
  parseTheme,
  parseTracking,
  parseAnnouncementBar,
  serializeLandingTrackingForPersist,
} from "@/lib/landing-blocks";
import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import { imageTextUsesMultiColumn } from "@/components/landing-builder/blocks/ImageTextBlock";
import type { LandingSettings } from "@/components/landing/types";
import {
  parseTenantBranding,
  resolveTenantLandingLogoSlots,
  type TenantBranding,
} from "@/lib/tenant-branding";
import { ChangeThemeModal } from "@/components/admin/ChangeThemeModal";
import {
  ThemeColorPickerRow,
  THEME_ACCENT_PRESETS,
  THEME_PRIMARY_PRESETS,
} from "@/components/admin/ThemeColorPickerRow";
import { ThemePresetStrip } from "@/components/admin/ThemePresetStrip";
import type { LandingLocale } from "@/lib/landing-templates";
import { getTemplateById } from "@/lib/landing-templates";
import {
  listThemeVariantsForTemplate,
  mergeTemplateThemeWithVariant,
  templateSupportsThemeVariants,
} from "@/lib/landing-theme-variants";
import {
  commerceCategorySkinsForTemplate,
  mergeTemplateThemeWithCategorySkin,
  templateSupportsCategorySkins,
} from "@/lib/landing-category-skins";
import type { BlockHighlight } from "@/components/landing-builder/BlockHighlightWrap";
import type { TaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import type { MaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import type { TaalPataliFunnelSectionId } from "@/lib/taal-patali-funnel-sections";
import type { MaslamasLoittaShopFunnelSectionId } from "@/lib/maslamas-loitta-shop-sections";
import { parseTaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import { parseMaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import { TaalPataliFunnelSettingsForm } from "@/components/admin/TaalPataliFunnelSettingsForm";
import { MaslamasLoittaShopFunnelSettingsForm } from "@/components/admin/MaslamasLoittaShopFunnelSettingsForm";
import type { TenantTrackingSettings } from "@/lib/tenant-tracking-settings";
import { resolveLandingMetaPixel } from "@/lib/meta-pixel/resolve-meta-pixel";
import { resolveLandingGA4 } from "@/lib/ga4/resolve-landing-ga4";
import { FULL_BLEED_BESPOKE_TEMPLATE_IDS } from "@/components/landing-builder/templates/registry";
import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import { VideoUploadZone } from "@/components/admin/VideoUploadZone";
import { deleteTenantImageClient } from "@/lib/images/client-delete";
import {
  getCheckoutProductImageUploadHint,
  getHeroBannerUploadHint,
  getHeroImageSectionUploadHint,
  getImageTextUploadHint,
  getLogoStripItemUploadHint,
  getLogoStripUrlGuidance,
  getPackageGridCardUploadHint,
  getTestimonialReviewImageUploadHint,
} from "@/lib/landing-image-upload-guidance";
import {
  setByPath,
  appendArrayItem,
  removeArrayItemAt,
} from "@/lib/landing-block-field-path";
import { syncDefaultVariantPrice } from "@/lib/landing-product-deal-copy";
import { useBlockHistory } from "@/components/admin/landing-editor/useBlockHistory";
import {
  EditControllerProvider,
  type EditControllerValue,
  type ImageEditRequest,
  type VideoEditRequest,
} from "@/components/landing-builder/edit/EditController";
import { ImageEditorModal } from "@/components/landing-builder/edit/ImageEditorModal";
import { VideoEditorModal } from "@/components/landing-builder/edit/VideoEditorModal";
import { Redo2, Settings2, Undo2, X } from "lucide-react";

export type LandingPageEditorInitial = {
  id: string;
  slug: string;
  title: string;
  productId: string;
  isPublished: boolean;
  theme: unknown;
  seo: unknown;
  tracking: unknown;
  announcementBar: unknown;
  blocks: unknown;
  /** Current locale of the page's block copy. Defaults to "en" when unset. */
  locale?: string | null;
  /**
   * Soft reference to the template the page was cloned from. Required for
   * the translate endpoint to find a counterpart blockset; pages created
   * without a template (or whose template was removed from the registry)
   * can't be translated.
   */
  templateId?: string | null;
  /** Bespoke funnel JSON (step funnel templates). */
  funnelConfig?: unknown;
  /** Bumps when the server row changes (e.g. after save + refresh). */
  updatedAt?: string;
};

const LANDING_LOCALE_LABELS: Record<LandingLocale, string> = {
  en: "English",
  bn: "Bangla",
};

function normalizeLocale(value: string | null | undefined): LandingLocale {
  return value === "bn" ? "bn" : "en";
}

export function LandingPageEditor({
  initial,
  products,
  settings,
  uploadScopedTenantId,
  canPersistGlobalSiteSettings,
  allowSwap = false,
  canPurgeTenantImages = true,
  tenantTracking = {} as TenantTrackingSettings,
  tenantBranding,
  initialDrawerOpen,
  initialTab,
}: {
  initial: LandingPageEditorInitial;
  products: LandingProduct[];
  settings: LandingSettings;
  /**
   * Footer fields in this editor map to global `SiteSettings` (one row for the whole platform).
   * Only `super_admin` may PUT `/api/settings`; tenant admins see read-only values.
   */
  canPersistGlobalSiteSettings: boolean;
  /** Admin tenant scope — super_admin funnel uploads need this on the client. */
  uploadScopedTenantId: string;
  /** Tenant default Meta Pixel (Marketing → Meta Pixel); drives preview resolution with page overrides. */
  tenantTracking?: TenantTrackingSettings;
  /**
   * When true, shows a "Change theme" button in the Settings tab that opens
   * the template gallery in a modal and replaces the current blocks + theme
   * on confirmation.
   *
   * Gated off by default: the swap flow is a destructive operation and the
   * plan calls for shipping it disabled initially while keeping the gallery
   * component reusable.
   */
  allowSwap?: boolean;
  /** When false, hero image removals and upload replacements skip Cloudinary DELETE. */
  canPurgeTenantImages?: boolean;
  /** Workspace branding — drives store logo in preview (Settings → Tenant branding). */
  tenantBranding?: TenantBranding;
  /** Open the settings/blocks drawer on first paint (e.g. after template preview save). */
  initialDrawerOpen?: boolean;
  /** Initial drawer tab when `initialDrawerOpen` is used. */
  initialTab?: "settings" | "blocks";
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"settings" | "blocks">(initialTab ?? "settings");
  const [saving, setSaving] = useState(false);
  /** Visual editor: settings/blocks drawer overlays the canvas on mobile; side panel on desktop. */
  const [drawerOpen, setDrawerOpen] = useState(initialDrawerOpen ?? false);
  /** Active inline image-edit request (from clicking an image on the canvas). */
  const [imageEdit, setImageEdit] = useState<ImageEditRequest | null>(null);
  const [videoEdit, setVideoEdit] = useState<VideoEditRequest | null>(null);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [productId, setProductId] = useState(initial.productId);
  const [isPublished, setIsPublished] = useState(initial.isPublished);
  const [theme, setTheme] = useState<LandingTheme>(parseTheme(initial.theme));
  /** Full theme snapshot before the last Business category / Classic palette chip apply (one-step undo). */
  const [themePaletteUndo, setThemePaletteUndo] = useState<LandingTheme | null>(null);
  /** Hover-only overrides for Settings-tab color swatches (live preview). */
  const [themeHoverPrimary, setThemeHoverPrimary] = useState<string | null>(null);
  const [themeHoverAccent, setThemeHoverAccent] = useState<string | null>(null);
  // Snapshot the theme the page loaded with so the Blocks-tab theme
  // strip can offer a one-click "Reset" back to it while the admin is
  // comparing presets. Captured once via `useRef` so subsequent edits
  // don't overwrite the baseline.
  const initialThemeRef = useRef<LandingTheme>(parseTheme(initial.theme));
  const [seo, setSeo] = useState<LandingSeo>(parseSeo(initial.seo));
  const [tracking, setTracking] = useState<LandingTracking>(parseTracking(initial.tracking));
  const [landingMetaCapiToken, setLandingMetaCapiToken] = useState("");
  const [clearLandingMetaCapiToken, setClearLandingMetaCapiToken] = useState(false);
  const [ann, setAnn] = useState<AnnouncementBarEditorState>(() =>
    announcementBarEditorStateFromParsed(parseAnnouncementBar(initial.announcementBar)),
  );
  const {
    blocks,
    setBlocks,
    undo,
    redo,
    resetHistory,
    canUndo,
    canRedo,
  } = useBlockHistory(parseBlocks(initial.blocks));
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "desktop">("mobile");
  const [locale, setLocale] = useState<LandingLocale>(() => normalizeLocale(initial.locale));
  const [translating, setTranslating] = useState(false);
  const [translateModalOpen, setTranslateModalOpen] = useState(false);
  const [taalFunnelCfg, setTaalFunnelCfg] = useState<TaalPataliFunnelConfig>(() =>
    parseTaalPataliFunnelConfig(initial.funnelConfig),
  );
  const [maslamasFunnelCfg, setMaslamasFunnelCfg] = useState<MaslamasLoittaShopFunnelConfig>(() =>
    parseMaslamasLoittaShopFunnelConfig(initial.funnelConfig),
  );
  const [funnelSectionFocus, setFunnelSectionFocus] = useState<string | null>(null);

  const fullBleedPreview = useMemo(
    () =>
      Boolean(
        initial.templateId &&
          FULL_BLEED_BESPOKE_TEMPLATE_IDS.has(String(initial.templateId)),
      ),
    [initial.templateId],
  );

  const [footerForm, setFooterForm] = useState({
    footerCompanyName: settings.footerCompanyName,
    footerAddress: settings.footerAddress,
    footerContactHeading: settings.footerContactHeading,
    footerStoreLabel: settings.footerStoreLabel,
    footerStoreUrl: settings.footerStoreUrl,
    footerStoreLinkText: settings.footerStoreLinkText,
    footerCopyrightLine: settings.footerCopyrightLine,
  });

  useEffect(() => {
    setFooterForm({
      footerCompanyName: settings.footerCompanyName,
      footerAddress: settings.footerAddress,
      footerContactHeading: settings.footerContactHeading,
      footerStoreLabel: settings.footerStoreLabel,
      footerStoreUrl: settings.footerStoreUrl,
      footerStoreLinkText: settings.footerStoreLinkText,
      footerCopyrightLine: settings.footerCopyrightLine,
    });
    // Re-sync when settings are refetched (updatedAt). Omitting individual footer
    // fields avoids resetting the form on unrelated parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.updatedAt]);

  useEffect(() => {
    if (tab !== "settings") setFunnelSectionFocus(null);
  }, [tab]);

  useEffect(() => {
    setTaalFunnelCfg(parseTaalPataliFunnelConfig(initial.funnelConfig));
    setMaslamasFunnelCfg(parseMaslamasLoittaShopFunnelConfig(initial.funnelConfig));
    // Re-sync when the row is refetched (updatedAt). Omitting `initial.funnelConfig`
    // avoids resetting the form on unrelated parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.id, initial.updatedAt]);

  useEffect(() => {
    setTracking(parseTracking(initial.tracking));
    setLandingMetaCapiToken("");
    setClearLandingMetaCapiToken(false);
    // Re-sync when the row is refetched (updatedAt). Omitting `initial.tracking`
    // avoids resetting the form on unrelated parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.id, initial.updatedAt]);

  const previewSettings = useMemo(
    () => ({ ...settings, ...footerForm }),
    [settings, footerForm],
  );

  const previewMetaPixel = useMemo(
    () => resolveLandingMetaPixel(tenantTracking, tracking),
    [tenantTracking, tracking],
  );
  const previewGa4 = useMemo(
    () => resolveLandingGA4(tenantTracking, tracking),
    [tenantTracking, tracking],
  );

  const previewTenantLandingLogo = useMemo(() => {
    const branding = parseTenantBranding(tenantBranding ?? {});
    return resolveTenantLandingLogoSlots(
      branding,
      initial.templateId,
      previewSettings.footerCompanyName,
    );
  }, [tenantBranding, initial.templateId, previewSettings.footerCompanyName]);

  // Two-way linking between the Blocks list (left) and the live preview
  // (right). `hovered` is transient; `selection` persists until another
  // block is clicked or the preview background is clicked. `source`
  // records which side triggered the latest selection so the opposite
  // side can auto-scroll into view without causing feedback loops.
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [selection, setSelection] = useState<{
    id: string | null;
    source: "left" | "right" | null;
  }>({ id: null, source: null });
  const blockCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const blocksScrollRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  // Align the counterpart element in the other panel with the originator
  // so they sit side-by-side at the same vertical position. We shift the
  // target panel's scrollTop by the delta between both elements' viewport
  // tops — this pins the target to the source in one move, regardless of
  // where either is currently scrolled. No-ops when either side isn't
  // mounted (e.g. hovering the preview while the Settings tab is active).
  const alignCounterpart = useCallback(
    (blockId: string, source: "left" | "right") => {
      const leftEl = blockCardRefs.current[blockId] ?? null;
      const rightEl =
        previewScrollRef.current?.querySelector<HTMLElement>(
          `[data-editor-block-id="${blockId}"]`,
        ) ?? null;
      const sourceEl = source === "left" ? leftEl : rightEl;
      const targetEl = source === "left" ? rightEl : leftEl;
      const targetScroll =
        source === "left" ? previewScrollRef.current : blocksScrollRef.current;
      if (!sourceEl || !targetEl || !targetScroll) return;
      const delta =
        targetEl.getBoundingClientRect().top -
        sourceEl.getBoundingClientRect().top;
      if (Math.abs(delta) < 2) return;
      targetScroll.scrollTo({
        top: targetScroll.scrollTop + delta,
        behavior: "smooth",
      });
    },
    [],
  );

  const handleHoverBlock = useCallback(
    (id: string | null, source?: "left" | "right") => {
      setHoveredBlockId(id);
      if (id && source) {
        // Defer to next frame so React can commit any ring/overlay
        // updates before we measure bounding rects.
        requestAnimationFrame(() => alignCounterpart(id, source));
      }
    },
    [alignCounterpart],
  );

  const handleSelectBlock = useCallback(
    (id: string | null, source: "left" | "right") => {
      // Compute the next id up front (toggle off when re-selecting the
      // same block) so we can use it both in the state update and in the
      // imperative align call below without relying on side-effects
      // inside the updater.
      const nextId = id !== null && id === selection.id ? null : id;
      setSelection(
        nextId === null
          ? { id: null, source: null }
          : { id: nextId, source },
      );
      if (nextId && source === "right") {
        setDrawerOpen(true);
        if (!fullBleedPreview) setTab("blocks");
      }
      // Left-originated selects can align immediately — the card already
      // exists and we don't need to flip tabs. Right-originated selects
      // may require flipping to the Blocks tab first, which the effect
      // below handles.
      if (nextId && source === "left") {
        requestAnimationFrame(() => alignCounterpart(nextId, "left"));
      }
    },
    [alignCounterpart, selection.id, fullBleedPreview],
  );

  const highlight = useMemo<BlockHighlight>(
    () => ({
      hoveredBlockId,
      selectedBlockId: selection.id,
      scrollSource: selection.source,
      onHover: handleHoverBlock,
      onSelect: handleSelectBlock,
    }),
    [hoveredBlockId, selection.id, selection.source, handleHoverBlock, handleSelectBlock],
  );

  // Drop refs for blocks that were removed so the map doesn't grow
  // unboundedly as the page is edited.
  useEffect(() => {
    const ids = new Set(blocks.map((b) => b.id));
    for (const key of Object.keys(blockCardRefs.current)) {
      if (!ids.has(key)) delete blockCardRefs.current[key];
    }
    // Clear stale selection/hover when the referenced block is gone.
    if (selection.id && !ids.has(selection.id)) {
      setSelection({ id: null, source: null });
    }
    if (hoveredBlockId && !ids.has(hoveredBlockId)) {
      setHoveredBlockId(null);
    }
  }, [blocks, selection.id, hoveredBlockId]);

  // When selection originates from the preview, flip to the Blocks tab
  // first if needed, then align the matching card beside the preview
  // section on the next paint (once the card is mounted).
  // Bespoke step funnels have no Blocks tab — skip tab switching.
  useEffect(() => {
    if (fullBleedPreview) return;
    if (!selection.id || selection.source !== "right") return;
    if (tab !== "blocks") {
      setTab("blocks");
      return;
    }
    const id = selection.id;
    requestAnimationFrame(() => alignCounterpart(id, "right"));
  }, [fullBleedPreview, selection.id, selection.source, tab, alignCounterpart]);

  useEffect(() => {
    if (fullBleedPreview && tab === "blocks") {
      setTab("settings");
    }
  }, [fullBleedPreview, tab]);

  // Only pages cloned from a template have a counterpart blockset to swap
  // to. Standalone or legacy pages keep the switch hidden rather than
  // offering a no-op button.
  const canTranslate = typeof initial.templateId === "string" && initial.templateId.length > 0;
  const targetLocale: LandingLocale = locale === "en" ? "bn" : "en";

  const previewProduct = useMemo(
    () => products.find((p) => p.id === productId) ?? products[0],
    [products, productId],
  );

  const [liveProduct, setLiveProduct] = useState<LandingProduct | undefined>(previewProduct);

  useEffect(() => {
    if (previewProduct) setLiveProduct(previewProduct);
  }, [previewProduct]);

  const patchProduct = useCallback((path: string, value: unknown) => {
    setLiveProduct((prev) => {
      if (!prev) return prev;
      let next = setByPath(prev, path, value);
      if (path === "price" || path === "discountPrice") {
        next = syncDefaultVariantPrice(next);
      }
      return next;
    });
  }, []);

  const announcementBar: AnnouncementBar | null = useMemo(
    () => announcementBarForPreview(ann),
    [ann],
  );

  const editorPreviewTheme = useMemo(
    () => ({
      ...theme,
      ...(themeHoverPrimary ? { primary: themeHoverPrimary } : {}),
      ...(themeHoverAccent ? { accent: themeHoverAccent } : {}),
    }),
    [theme, themeHoverPrimary, themeHoverAccent],
  );

  useEffect(() => {
    setThemeHoverPrimary(null);
    setThemeHoverAccent(null);
  }, [tab]);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/landing-pages/${initial.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim().toLowerCase(),
          productId,
          isPublished,
          theme,
          seo,
          tracking: serializeLandingTrackingForPersist(tracking),
          ...(landingMetaCapiToken.trim().length >= 20
            ? { metaConversionsAccessToken: landingMetaCapiToken.trim() }
            : {}),
          ...(clearLandingMetaCapiToken ? { clearMetaConversionsAccessToken: true } : {}),
          announcementBar: serializeAnnouncementBar(ann),
          blocks,
          ...(initial.templateId === "bd-taal-patali-funnel" ? { funnelConfig: taalFunnelCfg } : {}),
          ...(initial.templateId === "bd-maslamas-loitta-shop-funnel"
            ? { funnelConfig: maslamasFunnelCfg }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (canPersistGlobalSiteSettings) {
        const resSettings = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...settings, ...footerForm }),
        });
        const dataSettings = await resSettings.json();
        if (!resSettings.ok) throw new Error(dataSettings.error || "Footer settings save failed");
      }

      toast.success("Saved");
      setThemePaletteUndo(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [
    initial.id,
    initial.templateId,
    title,
    slug,
    productId,
    isPublished,
    theme,
    seo,
    tracking,
    landingMetaCapiToken,
    clearLandingMetaCapiToken,
    taalFunnelCfg,
    maslamasFunnelCfg,
    ann.text,
    ann.enabled,
    ann.hidden,
    blocks,
    settings,
    footerForm,
    router,
    canPersistGlobalSiteSettings,
  ]);

  const translate = useCallback(async () => {
    if (!canTranslate || translating) return;
    setTranslating(true);
    try {
      const res = await fetch(`/api/landing-pages/${initial.id}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: targetLocale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translate failed");
      resetHistory(parseBlocks(data.blocks));
      setLocale(normalizeLocale(data.locale));
      toast.success(`Switched to ${LANDING_LOCALE_LABELS[targetLocale]}`);
      setTranslateModalOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Translate failed");
    } finally {
      setTranslating(false);
    }
  }, [canTranslate, translating, initial.id, targetLocale, resetHistory]);

  function addBlock(type: LandingBlockType) {
    setBlocks((b) => [...b, createEmptyBlock(type)]);
  }

  function moveBlock(index: number, dir: -1 | 1) {
    setBlocks((prev) => {
      const j = index + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  const removeBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }, [setBlocks]);

  function patchBlock(id: string, patch: Partial<LandingBlock>) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? ({ ...b, ...patch } as LandingBlock) : b)),
    );
  }

  // --- Inline editing: field patch + block ops ---------------------------
  const patchField = useCallback((blockId: string, path: string, value: unknown) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? setByPath(b, path, value) : b)),
    );
  }, [setBlocks]);

  const getBlock = useCallback(
    (blockId: string) => blocks.find((b) => b.id === blockId),
    [blocks],
  );

  const listBlocks = useCallback(() => blocks, [blocks]);

  const setFontScale = useCallback(
    (blockId: string, fieldPath: string, scale: number) => {
      setBlocks((prev) =>
        prev.map((b) => {
          if (b.id !== blockId) return b;
          const styles = { ...(b.styles ?? {}) };
          if (!scale || scale === 1) delete styles[fieldPath];
          else styles[fieldPath] = { ...styles[fieldPath], fontScale: scale };
          const next = { ...b } as typeof b;
          if (Object.keys(styles).length) next.styles = styles;
          else delete next.styles;
          return next;
        }),
      );
    },
    [setBlocks],
  );

  const addArrayItem = useCallback(
    (blockId: string, arrayPath: string, item: unknown) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? appendArrayItem(b, arrayPath, item) : b)),
      );
    },
    [setBlocks],
  );

  const removeArrayItem = useCallback(
    (blockId: string, arrayPath: string, index: number) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? removeArrayItemAt(b, arrayPath, index) : b)),
      );
    },
    [setBlocks],
  );

  const patchSettings = useCallback((path: string, value: unknown) => {
    // Footer fields live in `footerForm`; only string leaves are inline-edited.
    setFooterForm((prev) =>
      path in prev ? { ...prev, [path]: value as string } : prev,
    );
  }, []);

  const setSelectedBlock = useCallback((id: string | null) => {
    setSelection(id === null ? { id: null, source: null } : { id, source: "right" });
  }, []);

  const openBlockSettings = useCallback((id: string) => {
    setDrawerOpen(true);
    if (!fullBleedPreview) setTab("blocks");
    setSelection({ id, source: "right" });
  }, [fullBleedPreview]);

  const moveBlockById = useCallback((id: string, dir: -1 | 1) => {
    setBlocks((prev) => {
      const i = prev.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, [setBlocks]);

  const duplicateBlock = useCallback((id: string) => {
    setBlocks((prev) => {
      const i = prev.findIndex((b) => b.id === id);
      if (i < 0) return prev;
      const clone = {
        ...structuredClone(prev[i]),
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `blk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      } as LandingBlock;
      const next = [...prev];
      next.splice(i + 1, 0, clone);
      return next;
    });
  }, [setBlocks]);

  const insertBlockAfter = useCallback((id: string, type: LandingBlockType) => {
    setBlocks((prev) => {
      const i = prev.findIndex((b) => b.id === id);
      const created = createEmptyBlock(type);
      const next = [...prev];
      next.splice(i < 0 ? prev.length : i + 1, 0, created);
      return next;
    });
  }, [setBlocks]);

  const setTopBarHidden = useCallback((hidden: boolean) => {
    setAnn((a) => ({ ...a, hidden }));
  }, []);

  const patchAnnouncement = useCallback((path: string, value: unknown) => {
    setAnn((a) => ({ ...a, [path]: typeof value === "string" ? value : String(value ?? "") }));
  }, []);

  // --- Undo / redo handled by useBlockHistory --------------------------

  const editController = useMemo<EditControllerValue>(
    () => ({
      patchField,
      getBlock,
      listBlocks,
      setFontScale,
      addArrayItem,
      removeArrayItem,
      selectedBlockId: selection.id,
      selectBlock: setSelectedBlock,
      openBlockSettings,
      moveBlock: moveBlockById,
      removeBlock,
      duplicateBlock,
      insertBlockAfter,
      openImageEditor: setImageEdit,
      openVideoEditor: setVideoEdit,
      settings: previewSettings,
      patchSettings,
      topBarHidden: ann.hidden,
      setTopBarHidden,
      patchAnnouncement,
      product: liveProduct,
      patchProduct,
    }),
    [
      patchField,
      getBlock,
      listBlocks,
      setFontScale,
      addArrayItem,
      removeArrayItem,
      selection.id,
      setSelectedBlock,
      openBlockSettings,
      moveBlockById,
      removeBlock,
      duplicateBlock,
      insertBlockAfter,
      previewSettings,
      patchSettings,
      ann.hidden,
      setTopBarHidden,
      patchAnnouncement,
      liveProduct,
      patchProduct,
    ],
  );

  // Global editor keyboard shortcuts. Ignored while typing in a
  // contentEditable region (the browser handles native text editing there).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement as HTMLElement | null;
      const typing = Boolean(active?.isContentEditable) ||
        active?.tagName === "INPUT" ||
        active?.tagName === "TEXTAREA" ||
        active?.tagName === "SELECT";
      const mod = e.metaKey || e.ctrlKey;

      if (mod && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        void save();
        return;
      }
      if (mod && (e.key === "b" || e.key === "B") && !typing) {
        e.preventDefault();
        setDrawerOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        if (videoEdit) setVideoEdit(null);
        else if (imageEdit) setImageEdit(null);
        else if (drawerOpen) setDrawerOpen(false);
        return;
      }
      if (typing) return;
      if (mod && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if (mod && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // `save` is stable via useCallback; imageEdit/videoEdit/drawerOpen read fresh.
  }, [save, undo, redo, imageEdit, videoEdit, drawerOpen]);

  if (!liveProduct) {
    return (
      <p className="text-neutral-600">
        No products in catalog.{" "}
        <Link href="/admin/products/new" className="text-emerald-700 underline">
          Create a product
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <div className="relative flex min-h-[calc(100vh-8rem)] flex-col lg:h-[calc(100vh-7rem)] lg:min-h-0 lg:flex-row-reverse">
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-30 bg-neutral-900/30 lg:hidden"
          aria-hidden
          onClick={() => setDrawerOpen(false)}
        />
      ) : null}
      <div
        className={`fixed inset-y-0 right-0 z-40 flex w-full max-w-[440px] flex-col border-l border-neutral-200 bg-white shadow-2xl transition-transform duration-300 ease-out lg:relative lg:z-auto lg:h-full lg:max-w-none lg:shadow-none ${
          drawerOpen
            ? "translate-x-0 lg:flex lg:w-[440px] lg:shrink-0"
            : "pointer-events-none translate-x-full lg:hidden"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link
            href="/admin/landing-pages"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Landing pages
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close editor panel"
            className="ml-auto rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {canTranslate ? (
              <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs">
                <span className="text-neutral-500">Language:</span>
                <span className="font-semibold text-neutral-800">
                  {LANDING_LOCALE_LABELS[locale]}
                </span>
                <button
                  type="button"
                  onClick={() => setTranslateModalOpen(true)}
                  disabled={translating}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100 disabled:opacity-50"
                >
                  Switch to {LANDING_LOCALE_LABELS[targetLocale]}
                </button>
              </div>
            ) : null}
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs">
              <label htmlFor="landing-page-status" className="text-neutral-500">
                Status
              </label>
              <select
                id="landing-page-status"
                value={isPublished ? "published" : "draft"}
                onChange={(e) => setIsPublished(e.target.value === "published")}
                className="max-w-[11rem] rounded-md border border-neutral-200 bg-white py-1 pl-2 pr-7 text-xs font-semibold text-neutral-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="draft">Draft — not on public URL</option>
                <option value="published">Published — live</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>

        {fullBleedPreview ? null : (
          <div className="flex gap-2 border-b border-neutral-200">
            {(["settings", "blocks"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`border-b-2 px-4 py-2 text-sm font-medium capitalize ${
                  tab === t
                    ? "border-emerald-700 text-emerald-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div
          ref={blocksScrollRef}
          className="mt-4 min-h-0 flex-1 space-y-6 overflow-y-auto pb-8"
        >
          {fullBleedPreview || tab === "settings" ? (
            <div className="max-w-2xl space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Slug</label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                />
                <p className="mt-1 text-xs text-neutral-500">/landing/{slug}</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Primary product</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {initial.templateId === "bd-taal-patali-funnel" ? (
                <TaalPataliFunnelSettingsForm
                  value={taalFunnelCfg}
                  onChange={setTaalFunnelCfg}
                  uploadScopedTenantId={uploadScopedTenantId}
                  sectionFocus={funnelSectionFocus as TaalPataliFunnelSectionId | null}
                  onSectionFocusChange={(id) => setFunnelSectionFocus(id)}
                />
              ) : null}
              {initial.templateId === "bd-maslamas-loitta-shop-funnel" ? (
                <MaslamasLoittaShopFunnelSettingsForm
                  value={maslamasFunnelCfg}
                  onChange={setMaslamasFunnelCfg}
                  uploadScopedTenantId={uploadScopedTenantId}
                  sectionFocus={funnelSectionFocus as MaslamasLoittaShopFunnelSectionId | null}
                  onSectionFocusChange={(id) => setFunnelSectionFocus(id)}
                />
              ) : null}

              <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                SEO
              </h3>
              <div>
                <label className="mb-1 block text-sm font-medium">Meta title (optional)</label>
                <input
                  value={seo.title ?? ""}
                  onChange={(e) => setSeo((s) => ({ ...s, title: e.target.value || undefined }))}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Meta description</label>
                <textarea
                  rows={2}
                  value={seo.description ?? ""}
                  onChange={(e) =>
                    setSeo((s) => ({ ...s, description: e.target.value || undefined }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">OG image URL</label>
                <input
                  value={seo.ogImageUrl ?? ""}
                  onChange={(e) =>
                    setSeo((s) => ({ ...s, ogImageUrl: e.target.value || undefined }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-4">
                <h3 className="text-sm font-semibold text-neutral-800">Theme</h3>
                {allowSwap ? (
                  <button
                    type="button"
                    onClick={() => setThemeModalOpen(true)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100"
                  >
                    Change theme…
                  </button>
                ) : null}
              </div>
              {templateSupportsCategorySkins(initial.templateId) ? (
                <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 px-3 py-3">
                  <span className="mb-2 block text-xs font-semibold text-neutral-700">
                    Business category{" "}
                    <span className="font-normal text-neutral-500">(same layout)</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {commerceCategorySkinsForTemplate(String(initial.templateId)).map((s) => {
                      const active = (theme.commerceCategorySkin ?? "") === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          title={s.mood}
                          onClick={() => {
                            if (active) return;
                            setThemePaletteUndo({ ...theme });
                            const tpl = getTemplateById(String(initial.templateId));
                            setTheme(
                              mergeTemplateThemeWithCategorySkin(
                                tpl?.theme ?? {},
                                String(initial.templateId),
                                s.id,
                              ),
                            );
                          }}
                          className={
                            "rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition " +
                            (active
                              ? "border-emerald-600 bg-white text-emerald-950 ring-1 ring-emerald-500/30"
                              : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-300")
                          }
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full border border-neutral-200"
                              style={{ backgroundColor: s.swatches[0] }}
                              aria-hidden
                            />
                            <span
                              className="h-2 w-2 shrink-0 rounded-full border border-neutral-200"
                              style={{ backgroundColor: s.swatches[1] }}
                              aria-hidden
                            />
                            <span className="leading-tight">
                              {locale === "bn" ? s.labelBn : s.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-neutral-500">
                    Curated vertical palettes — swap atmosphere without changing sections.
                  </p>
                </div>
              ) : null}
              {templateSupportsThemeVariants(initial.templateId) ? (
                <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 px-3 py-3">
                  <span className="mb-2 block text-xs font-semibold text-neutral-700">
                    Classic brand palettes{" "}
                    <span className="font-normal text-neutral-500">(same layout)</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {listThemeVariantsForTemplate(String(initial.templateId)).map((v) => {
                      const active =
                        !(theme.commerceCategorySkin ?? "") && (theme.themeVariant ?? "") === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          title={v.mood}
                          onClick={() => {
                            if (active) return;
                            setThemePaletteUndo({ ...theme });
                            const tpl = getTemplateById(String(initial.templateId));
                            setTheme(
                              mergeTemplateThemeWithVariant(
                                tpl?.theme ?? {},
                                String(initial.templateId),
                                v.id,
                              ),
                            );
                          }}
                          className={
                            "rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition " +
                            (active
                              ? "border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/30"
                              : "border-neutral-200 bg-white text-neutral-800 hover:border-emerald-300 hover:bg-white")
                          }
                        >
                          <span className="block leading-tight">
                            {locale === "bn" ? v.labelBn : v.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-neutral-500">
                    Original mood mixes — clears category skin when selected.
                  </p>
                </div>
              ) : null}
              {templateSupportsCategorySkins(initial.templateId) ||
              templateSupportsThemeVariants(initial.templateId) ? (
                <div className="mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-neutral-100 pt-3">
                  <button
                    type="button"
                    disabled={themePaletteUndo === null}
                    onClick={() => {
                      if (!themePaletteUndo) return;
                      setTheme(themePaletteUndo);
                      setThemePaletteUndo(null);
                      toast.success(locale === "bn" ? "প্যালেট আনডু করা হয়েছে" : "Palette change undone");
                    }}
                    className={
                      "rounded-lg border px-3 py-1.5 text-xs font-semibold transition " +
                      (themePaletteUndo === null
                        ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400"
                        : "border-amber-200 bg-amber-50 text-amber-950 hover:border-amber-300 hover:bg-amber-100")
                    }
                  >
                    {locale === "bn" ? "প্যালেট আনডু" : "Undo palette"}
                  </button>
                </div>
              ) : null}
              <p className="mb-3 text-xs text-neutral-500">
                Switching between Settings and Blocks clears live color hover preview until you hover again.
              </p>
              <div className="space-y-6">
                <ThemeColorPickerRow
                  label="Primary color"
                  value={theme.primary}
                  presets={THEME_PRIMARY_PRESETS}
                  onCommit={(hex) =>
                    setTheme((t) => ({ ...t, primary: hex.trim() || undefined }))
                  }
                  onHoverPreview={setThemeHoverPrimary}
                />
                <ThemeColorPickerRow
                  label="Accent color"
                  value={theme.accent}
                  presets={THEME_ACCENT_PRESETS}
                  onCommit={(hex) =>
                    setTheme((t) => ({ ...t, accent: hex.trim() || undefined }))
                  }
                  onHoverPreview={setThemeHoverAccent}
                />
                <p className="text-xs text-neutral-500">
                  Checkout actions (Place order, Continue, Order now) follow this accent — adjusted automatically for
                  contrast on your page background.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Background</label>
                <select
                  value={theme.bgStyle ?? "light"}
                  onChange={(e) =>
                    setTheme((t) => ({
                      ...t,
                      bgStyle: e.target.value === "dark" ? "dark" : "light",
                    }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>

              <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                Tracking
              </h3>
              <p className="mb-3 text-xs text-neutral-600">
                Meta Pixel and Google Analytics defaults live in{" "}
                <Link href="/admin/settings" className="font-medium text-emerald-700 hover:underline">
                  Settings → Marketing
                </Link>
                . Enable “Use custom pixel” only when this page should send events to a different
                pixel than your tenant default. You can optionally override GA4 with a page-specific
                Measurement ID below.
              </p>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Google Analytics Measurement ID (page override)
                </label>
                <input
                  value={tracking.gaId ?? ""}
                  onChange={(e) =>
                    setTracking((tr) => ({ ...tr, gaId: e.target.value || undefined }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                  placeholder="G-ABC123XYZ"
                />
                <p className="mt-1 text-xs text-neutral-500">
                  Optional. Leave blank to use your tenant default from Marketing settings.
                </p>
              </div>
              <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={tracking.useCustomMetaPixel === true}
                  onChange={(e) =>
                    setTracking((tr) => ({
                      ...tr,
                      useCustomMetaPixel: e.target.checked,
                    }))
                  }
                />
                <span>
                  <span className="font-medium text-neutral-800">Use custom Meta Pixel for this page</span>
                  <span className="mt-0.5 block text-xs font-normal text-neutral-600">
                    When off, events use your tenant default pixel from Marketing settings.
                  </span>
                </span>
              </label>
              <div className="mt-2">
                <label className="mb-1 block text-sm font-medium">Custom Meta Pixel ID</label>
                <input
                  value={tracking.customMetaPixelId ?? tracking.fbPixelId ?? ""}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    setTracking((tr) => ({
                      ...tr,
                      customMetaPixelId: v || undefined,
                      fbPixelId: undefined,
                    }));
                  }}
                  disabled={tracking.useCustomMetaPixel !== true}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm disabled:bg-neutral-50 disabled:text-neutral-400"
                  placeholder="Numeric pixel id"
                />
              </div>

              <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                <p className="text-sm font-medium text-neutral-800">Conversions API (server-side)</p>
                <p className="mt-1 text-xs text-neutral-600">
                  Optional token for this landing only. Stored on the server (never sent to visitors). Use a token from
                  the same Meta pixel you send browser events to for this page. Tenant default token is in Marketing
                  settings when this page does not use a page-only token. Server events (Purchase / Lead) fire after a
                  successful order or lead — not on every page view like the browser pixel.
                </p>
                <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={tracking.metaConversionsApiEnabled !== false}
                    onChange={(e) =>
                      setTracking((tr) => ({
                        ...tr,
                        metaConversionsApiEnabled: e.target.checked ? true : false,
                      }))
                    }
                  />
                  <span>
                    <span className="font-medium text-neutral-800">Enable Conversions API for this page</span>
                    <span className="mt-0.5 block text-xs font-normal text-neutral-600">
                      When off, no server-side Meta events use tokens for this landing (browser pixel is unchanged).
                    </span>
                  </span>
                </label>
                <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={tracking.useCustomMetaConversionsApi === true}
                    onChange={(e) =>
                      setTracking((tr) => ({
                        ...tr,
                        useCustomMetaConversionsApi: e.target.checked,
                      }))
                    }
                    disabled={tracking.metaConversionsApiEnabled === false}
                  />
                  <span>
                    <span className="font-medium text-neutral-800">Use custom access token for this page</span>
                    <span className="mt-0.5 block text-xs font-normal text-neutral-600">
                      When off, checkout prefers the tenant token from Marketing. When you save a new token below, this
                      page is marked as using a page-level token automatically.
                    </span>
                  </span>
                </label>
                {tracking.metaConversionsAccessTokenSet ? (
                  <p className="mt-2 text-xs font-medium text-emerald-800">A page-level token is saved.</p>
                ) : (
                  <p className="mt-2 text-xs text-amber-800">No page-level token saved.</p>
                )}
                <label className="mt-2 block text-sm">
                  <span className="text-neutral-700">New access token (optional)</span>
                  <input
                    type="password"
                    autoComplete="off"
                    value={landingMetaCapiToken}
                    onChange={(e) => {
                      const v = e.target.value;
                      setLandingMetaCapiToken(v);
                      if (v) setClearLandingMetaCapiToken(false);
                      if (v.trim().length >= 20) {
                        setTracking((tr) => ({ ...tr, useCustomMetaConversionsApi: true }));
                      }
                    }}
                    placeholder="Leave blank to keep the current token"
                    disabled={tracking.metaConversionsApiEnabled === false}
                    className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm disabled:bg-neutral-50 disabled:text-neutral-400"
                  />
                </label>
                <label className="mt-2 flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={clearLandingMetaCapiToken}
                    onChange={(e) => {
                      setClearLandingMetaCapiToken(e.target.checked);
                      if (e.target.checked) setLandingMetaCapiToken("");
                    }}
                    disabled={tracking.metaConversionsApiEnabled === false}
                  />
                  <span className="text-neutral-700">Remove saved page-level token</span>
                </label>
              </div>

              <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                Announcement bar
              </h3>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={ann.hidden}
                  onChange={(e) => setAnn((a) => ({ ...a, hidden: e.target.checked }))}
                />
                <span>
                  <span className="font-medium text-neutral-800">Hide top bar entirely</span>
                  <span className="mt-0.5 block text-xs font-normal text-neutral-600">
                    Removes both the custom announcement and the default “Order on WhatsApp … | Call …” strip from the
                    top of the page.
                  </span>
                </span>
              </label>
              <label
                className={`flex items-center gap-2 text-sm ${ann.hidden ? "opacity-50" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={ann.enabled}
                  disabled={ann.hidden}
                  onChange={(e) => setAnn((a) => ({ ...a, enabled: e.target.checked }))}
                />
                Show custom bar (replaces default WhatsApp strip when text is set)
              </label>
              <textarea
                rows={2}
                value={ann.text}
                disabled={ann.hidden}
                onChange={(e) => setAnn((a) => ({ ...a, text: e.target.value }))}
                className={`w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm ${
                  ann.hidden ? "bg-neutral-50 text-neutral-400" : ""
                }`}
                placeholder="e.g. Free delivery on orders above ৳1000"
              />

              <h3 className="border-t border-neutral-200 pt-4 text-sm font-semibold text-neutral-800">
                Footer
              </h3>
              {canPersistGlobalSiteSettings ? (
                <p className="text-xs text-neutral-600">
                  Company name, address, and main store link below the template blocks. Phone and WhatsApp use
                  the numbers in{" "}
                  <Link href="/admin/settings" className="font-medium text-emerald-700 hover:underline">
                    Site settings
                  </Link>
                  .
                </p>
              ) : (
                <p className="text-xs text-neutral-600">
                  These values come from platform-wide site settings (same footer on every tenant storefront).
                  Only a super admin can change them under{" "}
                  <Link href="/admin/settings" className="font-medium text-emerald-700 hover:underline">
                    Settings → Landing page defaults
                  </Link>
                  .
                </p>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium">Company / brand name</label>
                <input
                  value={footerForm.footerCompanyName}
                  onChange={(e) =>
                    setFooterForm((f) => ({ ...f, footerCompanyName: e.target.value }))
                  }
                  readOnly={!canPersistGlobalSiteSettings}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                    !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                  }`}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Address</label>
                <textarea
                  rows={2}
                  value={footerForm.footerAddress}
                  onChange={(e) => setFooterForm((f) => ({ ...f, footerAddress: e.target.value }))}
                  readOnly={!canPersistGlobalSiteSettings}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                    !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                  }`}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Contact column heading</label>
                <input
                  value={footerForm.footerContactHeading}
                  onChange={(e) =>
                    setFooterForm((f) => ({ ...f, footerContactHeading: e.target.value }))
                  }
                  readOnly={!canPersistGlobalSiteSettings}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                    !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                  }`}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Main store label</label>
                  <input
                    value={footerForm.footerStoreLabel}
                    onChange={(e) =>
                      setFooterForm((f) => ({ ...f, footerStoreLabel: e.target.value }))
                    }
                    readOnly={!canPersistGlobalSiteSettings}
                    className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                      !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                    }`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Store link text</label>
                  <input
                    value={footerForm.footerStoreLinkText}
                    onChange={(e) =>
                      setFooterForm((f) => ({ ...f, footerStoreLinkText: e.target.value }))
                    }
                    readOnly={!canPersistGlobalSiteSettings}
                    className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                      !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                    }`}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Store URL</label>
                <input
                  value={footerForm.footerStoreUrl}
                  onChange={(e) => setFooterForm((f) => ({ ...f, footerStoreUrl: e.target.value }))}
                  readOnly={!canPersistGlobalSiteSettings}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm ${
                    !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                  }`}
                />
                <p className="mt-0.5 text-xs text-neutral-500">Empty hides the main store line.</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Copyright line (optional)</label>
                <input
                  value={footerForm.footerCopyrightLine ?? ""}
                  onChange={(e) =>
                    setFooterForm((f) => ({
                      ...f,
                      footerCopyrightLine: e.target.value ? e.target.value : null,
                    }))
                  }
                  readOnly={!canPersistGlobalSiteSettings}
                  className={`w-full rounded-lg border border-neutral-300 px-3 py-2 ${
                    !canPersistGlobalSiteSettings ? "cursor-not-allowed bg-neutral-50 text-neutral-600" : ""
                  }`}
                />
              </div>
            </div>
          ) : (
            <div className="max-w-2xl space-y-4">
              <ThemePresetStrip
                currentTheme={theme}
                onApplyTheme={(nextTheme, pickedTemplateId) => {
                  const merged = templateSupportsCategorySkins(pickedTemplateId)
                    ? mergeTemplateThemeWithCategorySkin(
                        nextTheme,
                        pickedTemplateId,
                        undefined,
                      )
                    : templateSupportsThemeVariants(pickedTemplateId)
                      ? mergeTemplateThemeWithVariant(
                          nextTheme,
                          pickedTemplateId,
                          undefined,
                        )
                      : nextTheme;
                  setTheme(merged);
                  toast.success("Theme applied — blocks kept intact");
                }}
                onResetTheme={() => {
                  setTheme(initialThemeRef.current);
                  setThemePaletteUndo(null);
                  toast.success("Reverted to original theme");
                }}
                isResetDisabled={
                  (theme.primary ?? "") ===
                    (initialThemeRef.current.primary ?? "") &&
                  (theme.accent ?? "") ===
                    (initialThemeRef.current.accent ?? "") &&
                  (theme.bgStyle ?? "light") ===
                    (initialThemeRef.current.bgStyle ?? "light") &&
                  (theme.fontDisplay ?? "sans") ===
                    (initialThemeRef.current.fontDisplay ?? "sans") &&
                  (theme.themeVariant ?? "") ===
                    (initialThemeRef.current.themeVariant ?? "") &&
                  (theme.commerceCategorySkin ?? "") ===
                    (initialThemeRef.current.commerceCategorySkin ?? "")
                }
              />
              <p className="text-sm text-neutral-600">Add blocks and reorder. Checkout block defines where orders are placed.</p>
              <div className="flex flex-wrap gap-2">
                {ALLOWED_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBlock(type)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                  >
                    + {type}
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                {blocks.map((block, index) => {
                  const isHovered = hoveredBlockId === block.id;
                  const isSelected = selection.id === block.id;
                  const ringClass = isSelected
                    ? "ring-2 ring-emerald-600 shadow-emerald-100"
                    : isHovered
                      ? "ring-1 ring-emerald-300"
                      : "";
                  return (
                    <div
                      key={block.id}
                      ref={(el) => {
                        blockCardRefs.current[block.id] = el;
                      }}
                      data-editor-block-card-id={block.id}
                      onMouseEnter={() => handleHoverBlock(block.id, "left")}
                      onMouseLeave={() => {
                        if (hoveredBlockId === block.id) handleHoverBlock(null);
                      }}
                      onClick={(e) => {
                        // Let form controls and action buttons inside the
                        // card keep their native behavior without
                        // hijacking the selection toggle.
                        const target = e.target as HTMLElement;
                        if (
                          target.closest(
                            "input, textarea, select, button, label, a",
                          )
                        ) {
                          return;
                        }
                        handleSelectBlock(block.id, "left");
                      }}
                      className={`cursor-pointer rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition ${ringClass}`}
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase text-neutral-500">
                          {block.type}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            className="rounded border px-2 text-sm"
                            onClick={() => moveBlock(index, -1)}
                            disabled={index === 0}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="rounded border px-2 text-sm"
                            onClick={() => moveBlock(index, 1)}
                            disabled={index === blocks.length - 1}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="rounded border px-2 text-sm text-red-600"
                            onClick={() => removeBlock(block.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      <BlockFields
                        block={block}
                        landingPageId={initial.id}
                        canPurgeTenantImages={canPurgeTenantImages}
                        templateId={initial.templateId}
                        onChange={(next) => patchBlock(block.id, next)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>

      <div
        className="flex w-full min-w-0 flex-1 flex-col border-t border-neutral-200 bg-neutral-100 lg:min-h-0 lg:border-t-0"
        onClick={(e) => {
          // Any click in the preview pane that didn't land on a wrapped
          // block clears the selection so the editor can highlight
          // something new.
          const target = e.target as HTMLElement;
          if (!target.closest("[data-editor-block-id]")) {
            if (selection.id !== null) handleSelectBlock(null, "right");
          }
        }}
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-neutral-200 bg-neutral-100 px-3 py-1.5">
          <span className="text-sm font-semibold text-neutral-700">Editing canvas</span>
          <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl/Cmd+Z)"
              className="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl/Cmd+Shift+Z)"
              className="rounded-md p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            title="Settings & blocks (Ctrl/Cmd+B)"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              drawerOpen
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Settings &amp; blocks
          </button>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <div className="ml-auto flex rounded-lg border border-neutral-200 bg-white p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setPreviewViewport("mobile")}
              className={
                previewViewport === "mobile"
                  ? "rounded-md bg-emerald-100 px-2.5 py-1 text-emerald-900"
                  : "rounded-md px-2.5 py-1 text-neutral-600 hover:text-neutral-900"
              }
            >
              Mobile
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport("desktop")}
              className={
                previewViewport === "desktop"
                  ? "rounded-md bg-emerald-100 px-2.5 py-1 text-emerald-900"
                  : "rounded-md px-2.5 py-1 text-neutral-600 hover:text-neutral-900"
              }
            >
              Desktop
            </button>
          </div>
        </div>
        <div
          ref={previewScrollRef}
          className="max-h-[calc(100vh-6rem)] overflow-y-auto overflow-x-auto lg:max-h-none lg:min-h-0 lg:flex-1"
        >
          <div
            className={`my-3 shrink-0 rounded-md border border-neutral-300 bg-white shadow-md lg:my-5 ${
              previewViewport === "mobile"
                ? "mx-auto w-[360px] max-w-full overflow-hidden"
                : fullBleedPreview
                  ? "w-full min-w-0 overflow-x-hidden"
                  : "mx-auto w-[768px]"
            }`}
          >
            <EditControllerProvider value={editController}>
              <LandingPageView
                blocks={blocks}
                product={liveProduct}
                settings={previewSettings}
                landingPageId={initial.id}
                theme={editorPreviewTheme}
                announcementBar={announcementBar}
                preview
                previewViewport={previewViewport}
                templateId={initial.templateId}
                locale={locale}
                highlight={highlight}
                metaPixel={previewMetaPixel}
                ga4={previewGa4}
                tenantLandingLogo={previewTenantLandingLogo}
                funnelConfig={
                  initial.templateId === "bd-taal-patali-funnel"
                    ? taalFunnelCfg
                    : initial.templateId === "bd-maslamas-loitta-shop-funnel"
                      ? maslamasFunnelCfg
                      : undefined
                }
                funnelEditorSection={
                  (initial.templateId === "bd-taal-patali-funnel" ||
                    initial.templateId === "bd-maslamas-loitta-shop-funnel") &&
                  (fullBleedPreview || tab === "settings")
                    ? funnelSectionFocus
                    : null
                }
              />
            </EditControllerProvider>
          </div>
        </div>
      </div>

      {imageEdit ? (
        <ImageEditorModal
          request={imageEdit}
          landingPageId={initial.id}
          uploadScopedTenantId={uploadScopedTenantId}
          canPurgeTenantImages={canPurgeTenantImages}
          patchField={patchField}
          onClose={() => setImageEdit(null)}
        />
      ) : null}

      {videoEdit ? (
        <VideoEditorModal
          request={videoEdit}
          landingPageId={initial.id}
          uploadScopedTenantId={uploadScopedTenantId}
          canPurgeTenantImages={canPurgeTenantImages}
          patchField={patchField}
          onClose={() => setVideoEdit(null)}
        />
      ) : null}

      {allowSwap ? (
        <ChangeThemeModal
          open={themeModalOpen}
          onClose={() => setThemeModalOpen(false)}
          onApply={({
            theme: nextTheme,
            blocks: nextBlocks,
            locale: nextLocale,
            templateId: nextTemplateId,
          }) => {
            const mergedTheme =
              nextTemplateId && templateSupportsCategorySkins(nextTemplateId)
                ? mergeTemplateThemeWithCategorySkin(
                    nextTheme,
                    nextTemplateId,
                    undefined,
                  )
                : nextTemplateId && templateSupportsThemeVariants(nextTemplateId)
                  ? mergeTemplateThemeWithVariant(nextTheme, nextTemplateId, undefined)
                  : nextTheme;
            setTheme(mergedTheme);
            resetHistory(nextBlocks);
            setLocale(nextLocale);
          }}
        />
      ) : null}

      <TranslateConfirmModal
        open={translateModalOpen}
        fromLocale={locale}
        toLocale={targetLocale}
        translating={translating}
        onCancel={() => {
          if (!translating) setTranslateModalOpen(false);
        }}
        onConfirm={() => void translate()}
      />
    </div>
  );
}

function TranslateConfirmModal({
  open,
  fromLocale,
  toLocale,
  translating,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  fromLocale: LandingLocale;
  toLocale: LandingLocale;
  translating: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Switch language to ${LANDING_LOCALE_LABELS[toLocale]}`}
      onClick={onCancel}
    >
      <div
        className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-neutral-900">
            Switch to {LANDING_LOCALE_LABELS[toLocale]}?
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Replace all template-provided copy with the{" "}
            {LANDING_LOCALE_LABELS[toLocale]} version? Your custom blocks
            (any blocks you added yourself) will be kept.
          </p>
          <p className="mt-2 text-sm text-neutral-500">
            Any edits you made to the original{" "}
            {LANDING_LOCALE_LABELS[fromLocale]} copy in template-seeded
            blocks will be overwritten.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 bg-neutral-50 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={translating}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-400 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={translating}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {translating
              ? "Switching…"
              : `Switch to ${LANDING_LOCALE_LABELS[toLocale]}`}
          </button>
        </div>
      </div>
    </div>
  );
}


function LandingImageDisplayPickers({
  fit,
  position,
  onFit,
  onPosition,
  disabled,
}: {
  fit?: LandingImageObjectFit;
  position?: LandingImageObjectPosition;
  onFit: (next: LandingImageObjectFit | undefined) => void;
  onPosition: (next: LandingImageObjectPosition | undefined) => void;
  disabled?: boolean;
}) {
  return (
    <div className={disabled ? "pointer-events-none space-y-2 opacity-50" : "space-y-2"}>
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">Photo in frame</span>
        <select
          className="w-full rounded border border-neutral-300 px-2 py-1.5 text-sm"
          value={fit ?? "cover"}
          onChange={(e) => {
            const v = e.target.value as LandingImageObjectFit;
            onFit(v === "cover" ? undefined : v);
          }}
        >
          <option value="cover">Fill frame (may crop)</option>
          <option value="contain">Show full image (may letterbox)</option>
        </select>
      </div>
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">Focal point</span>
        <select
          className="w-full rounded border border-neutral-300 px-2 py-1.5 text-sm"
          value={position ?? "center"}
          onChange={(e) => {
            const v = e.target.value as LandingImageObjectPosition;
            onPosition(v === "center" ? undefined : v);
          }}
        >
          <option value="center">Center</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </div>
    </div>
  );
}

function ShowProductPriceToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-neutral-200 bg-neutral-50/80 p-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5"
      />
      <span>
        <span className="font-medium text-neutral-800">Show product price</span>
        <span className="mt-0.5 block text-xs font-normal text-neutral-600">
          Shows the linked catalog product&apos;s sale price. When a compare (original) price is set on the product,
          it appears struck-through beside the sale price.
        </span>
      </span>
    </label>
  );
}

function HeroEditorFields({
  block,
  onChange,
  landingPageId,
  canPurgeTenantImages,
  templateId,
}: {
  block: Extract<LandingBlock, { type: "hero" }>;
  onChange: (next: Partial<LandingBlock>) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
}) {
  async function removeBanner() {
    if (block.bannerTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(block.bannerTenantImageId);
    }
    onChange({
      bannerUrl: undefined,
      bannerTenantImageId: undefined,
      bannerObjectFit: undefined,
      bannerObjectPosition: undefined,
    });
  }

  async function removeImageSection() {
    if (block.imageSectionTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(block.imageSectionTenantImageId);
    }
    onChange({
      imageSectionUrl: undefined,
      imageSectionTenantImageId: undefined,
      imageSectionObjectFit: undefined,
      imageSectionObjectPosition: undefined,
    });
  }

  function patchFdfDealPanel(field: "eyebrow" | "title" | "compareLine" | "footer", value: string) {
    const cur = block.fdfDealPanel ?? {};
    const v = value.trim() || undefined;
    const merged = { ...cur, [field]: v };
    const anySet =
      Boolean(merged.eyebrow?.trim()) ||
      Boolean(merged.title?.trim()) ||
      Boolean(merged.compareLine?.trim()) ||
      Boolean(merged.footer?.trim());
    onChange({ fdfDealPanel: anySet ? merged : undefined });
  }

  return (
    <div className="space-y-3 text-sm">
      {templateId === "minimal-fast-commerce" ||
      templateId === "flash-deal-funnel" ||
      templateId === "story-led-trust-commerce" ||
      templateId === "structured-trust-commerce" ||
      templateId === "story-commerce-experience" ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/90 px-3 py-2 text-xs leading-snug text-emerald-950">
          <span className="font-semibold">Hero banner</span> — use the upload below for your main wide photo (above the
          headline on these store layouts). Optional second strip: enable &quot;Show image section above hero text&quot;.
          {templateId === "story-led-trust-commerce" ? (
            <>
              {" "}
              <span className="font-semibold">Story-Led Trust Commerce:</span> the photo sits as a tall masthead beside the
              headline — choose craft, grove, or kitchen light, not a loud promo collage.
            </>
          ) : null}
          {templateId === "structured-trust-commerce" ? (
            <>
              {" "}
              <span className="font-semibold">Structured Trust Commerce:</span> upload a 4∶5 pack or bottle shot for the
              framed product column; enable the image section above hero for an optional 21∶9 authority band (lab, shelf,
              certificate wall).
            </>
          ) : null}
          {templateId === "story-commerce-experience" ? (
            <>
              {" "}
              <span className="font-semibold">Story Commerce Experience:</span> upload a tall craft masthead — headline and
              CTAs stay visible even before upload; with a banner they overlap the bottom of the photo.
            </>
          ) : null}
        </div>
      ) : null}
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">Hero layout</span>
        <select
          className="w-full rounded border border-neutral-300 px-2 py-1.5"
          value={block.layout ?? "overlay"}
          onChange={(e) =>
            onChange({
              layout: e.target.value as HeroLayoutMode,
            })
          }
        >
          <option value="stacked">Stacked — image on top, text below</option>
          <option value="overlay">Overlay — text on the image</option>
        </select>
      </div>

      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Eyebrow"
        value={block.eyebrow ?? ""}
        onChange={(e) => onChange({ eyebrow: e.target.value })}
      />
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Heading"
        value={block.heading}
        onChange={(e) => onChange({ heading: e.target.value })}
      />
      <textarea
        className="w-full rounded border px-2 py-1"
        placeholder="Subtext"
        rows={2}
        value={block.sub ?? ""}
        onChange={(e) => onChange({ sub: e.target.value })}
      />

      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">Hero banner</span>
        <p className="mb-1.5 text-xs leading-snug text-neutral-500">
          Overlay layout: full-width background behind the text. Stacked layout: wide image band above the text
          panel.
        </p>
        <ImageUploadZone
          context="page"
          landingPageId={landingPageId}
          previousImageId={block.bannerTenantImageId}
          previewUrl={block.bannerUrl}
          deletePreviousAfterReplace={canPurgeTenantImages}
          onUploaded={(r) =>
            onChange({
              bannerUrl: r.url,
              bannerTenantImageId: r.imageId,
            })
          }
          hint={getHeroBannerUploadHint(templateId, block)}
        />
        <input
          className="mt-2 w-full rounded border px-2 py-1 font-mono text-xs"
          placeholder="Or paste image URL"
          value={block.bannerUrl ?? ""}
          onChange={(e) =>
            onChange({
              bannerUrl: e.target.value || undefined,
              bannerTenantImageId: undefined,
            })
          }
        />
        {block.bannerUrl ? (
          <button
            type="button"
            className="mt-1.5 text-xs font-medium text-red-600 hover:underline"
            onClick={() => void removeBanner()}
          >
            Remove banner
          </button>
        ) : null}
        {block.bannerUrl ? (
          <div className="mt-3 rounded border border-neutral-200 bg-white p-3">
            <LandingImageDisplayPickers
              fit={block.bannerObjectFit}
              position={block.bannerObjectPosition}
              onFit={(bannerObjectFit) => onChange({ bannerObjectFit })}
              onPosition={(bannerObjectPosition) => onChange({ bannerObjectPosition })}
            />
          </div>
        ) : null}
      </div>

      {(block.layout ?? "overlay") === "overlay" ? (
        <div>
          <span className="mb-1 block text-xs font-medium text-neutral-600">Tint over photo (readability)</span>
          <select
            className="w-full rounded border border-neutral-300 px-2 py-1.5"
            value={block.overlay ?? "medium"}
            onChange={(e) =>
              onChange({
                overlay: e.target.value as HeroOverlayStrength,
              })
            }
          >
            <option value="light">Light — brighter photo</option>
            <option value="medium">Medium — balanced (default)</option>
            <option value="strong">Strong — heaviest tint for busy photos</option>
          </select>
        </div>
      ) : null}

      <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 p-3">
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={block.imageSectionEnabled === true}
            onChange={(e) => onChange({ imageSectionEnabled: e.target.checked })}
            className="mt-0.5"
          />
          <span>
            <span className="font-medium text-neutral-800">Show image section above hero text</span>
            <span className="mt-0.5 block text-xs font-normal text-neutral-600">
              Full-width image strip above the headline and CTA (stacked: between banner and text; overlay: before the
              hero). Video stays below the hero when enabled. Leave the hero banner empty if you do not want text on top
              of a photo.
            </span>
          </span>
        </label>
        {block.imageSectionEnabled === true ? (
          <div className="mt-3 space-y-2 border-t border-neutral-200/80 pt-3">
            <ImageUploadZone
              context="page"
              landingPageId={landingPageId}
              previousImageId={block.imageSectionTenantImageId}
              previewUrl={block.imageSectionUrl}
              deletePreviousAfterReplace={canPurgeTenantImages}
              onUploaded={(r) =>
                onChange({
                  imageSectionUrl: r.url,
                  imageSectionTenantImageId: r.imageId,
                })
              }
              hint={getHeroImageSectionUploadHint(templateId)}
              chooseLabel="Choose section image"
            />
            <input
              className="w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-xs"
              placeholder="Or paste image URL"
              value={block.imageSectionUrl ?? ""}
              onChange={(e) =>
                onChange({
                  imageSectionUrl: e.target.value || undefined,
                  imageSectionTenantImageId: undefined,
                })
              }
            />
            {block.imageSectionUrl ? (
              <button
                type="button"
                className="text-xs font-medium text-red-600 hover:underline"
                onClick={() => void removeImageSection()}
              >
                Remove image
              </button>
            ) : null}
            {block.imageSectionUrl ? (
              <div className="rounded border border-neutral-200 bg-white p-3">
                <LandingImageDisplayPickers
                  fit={block.imageSectionObjectFit}
                  position={block.imageSectionObjectPosition}
                  onFit={(imageSectionObjectFit) => onChange({ imageSectionObjectFit })}
                  onPosition={(imageSectionObjectPosition) => onChange({ imageSectionObjectPosition })}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 p-3">
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={block.videoEnabled === true}
            onChange={(e) => onChange({ videoEnabled: e.target.checked })}
            className="mt-0.5"
          />
          <span>
            <span className="font-medium text-neutral-800">Show video section</span>
            <span className="mt-0.5 block text-xs font-normal text-neutral-600">
              YouTube or Vimeo link, shown below the hero block when enabled.
            </span>
          </span>
        </label>
        {block.videoEnabled === true ? (
          <input
            className="mt-2 w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-xs"
            placeholder="https://www.youtube.com/watch?v=… or Vimeo URL"
            value={block.videoUrl ?? ""}
            onChange={(e) => onChange({ videoUrl: e.target.value || undefined })}
          />
        ) : null}
      </div>

      <ShowProductPriceToggle
        checked={block.showProductPrice === true}
        onChange={(showProductPrice) =>
          onChange({ showProductPrice: showProductPrice ? true : undefined })
        }
      />

      <input
        className="w-full rounded border px-2 py-1"
        placeholder="CTA label"
        value={block.ctaLabel ?? ""}
        onChange={(e) => onChange({ ctaLabel: e.target.value })}
      />

      {templateId === "flash-deal-funnel" ||
      templateId === "bd-flash-sale-conversion-pro" ||
      templateId === "bd-video-sales-funnel-elite" ? (
        <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/90 p-3">
          <p className="text-xs font-semibold text-amber-950">
            {templateId === "flash-deal-funnel"
              ? "Flash Deal template — promo hero extras"
              : "Offer / price card (static copy)"}
          </p>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-neutral-800">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={block.dealPanelHidden !== true}
              onChange={(e) =>
                onChange({ dealPanelHidden: e.target.checked ? undefined : true })
              }
            />
            <span>
              Show offer / price card{" "}
              <span className="text-neutral-600">
                (decorative — not linked to product price in the database)
              </span>
            </span>
          </label>
          {templateId === "flash-deal-funnel" ? (
            <input
              className="w-full rounded border border-neutral-300 px-2 py-1.5 text-sm"
              placeholder="Secondary CTA label (link to bundles)"
              value={block.secondaryCtaLabel ?? ""}
              onChange={(e) => onChange({ secondaryCtaLabel: e.target.value.trim() || undefined })}
            />
          ) : null}
          {block.dealPanelHidden !== true ? (
            <>
              <p className="text-[11px] leading-snug text-neutral-700">
                {templateId === "flash-deal-funnel"
                  ? "Offer summary card — right column beside the headline (defaults exist per page language if left empty)."
                  : "Hero price lines and discount badge (defaults exist per page language if left empty)."}
              </p>
              <input
                className="w-full rounded border px-2 py-1 text-xs"
                placeholder="Eyebrow / discount (e.g. 60% OFF)"
                value={block.fdfDealPanel?.eyebrow ?? ""}
                onChange={(e) => patchFdfDealPanel("eyebrow", e.target.value)}
              />
              <input
                className="w-full rounded border px-2 py-1 text-xs"
                placeholder="Price headline (e.g. Starting at ৳1,290)"
                value={block.fdfDealPanel?.title ?? ""}
                onChange={(e) => patchFdfDealPanel("title", e.target.value)}
              />
              <input
                className="w-full rounded border px-2 py-1 text-xs"
                placeholder="Strikethrough line (e.g. MRP ৳2,500)"
                value={block.fdfDealPanel?.compareLine ?? ""}
                onChange={(e) => patchFdfDealPanel("compareLine", e.target.value)}
              />
              <input
                className="w-full rounded border px-2 py-1 text-xs"
                placeholder="Footer micro-line (e.g. COD · confirmation)"
                value={block.fdfDealPanel?.footer ?? ""}
                onChange={(e) => patchFdfDealPanel("footer", e.target.value)}
              />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function VideoEditorFields({
  block,
  onChange,
  landingPageId,
  canPurgeTenantImages,
}: {
  block: Extract<LandingBlock, { type: "video" }>;
  onChange: (next: Partial<LandingBlock>) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
}) {
  const isFile = Boolean(block.videoTenantImageId);

  async function removeVideo() {
    if (block.videoTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(block.videoTenantImageId);
    }
    onChange({ videoUrl: undefined, videoTenantImageId: undefined });
  }

  return (
    <div className="space-y-3 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Heading (optional)"
        value={block.heading ?? ""}
        onChange={(e) => onChange({ heading: e.target.value })}
      />
      <textarea
        className="w-full rounded border px-2 py-1"
        rows={2}
        placeholder="Supporting text (optional)"
        value={block.body ?? ""}
        onChange={(e) => onChange({ body: e.target.value })}
      />
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">Upload a video file</span>
        <VideoUploadZone
          landingPageId={landingPageId}
          previousImageId={block.videoTenantImageId}
          previewUrl={isFile ? block.videoUrl : null}
          deletePreviousAfterReplace={canPurgeTenantImages}
          chooseLabel={isFile ? "Replace video" : "Upload video"}
          onRemoveVideo={block.videoUrl ? () => void removeVideo() : undefined}
          onUploaded={(r) =>
            onChange({ videoUrl: r.url, videoTenantImageId: r.imageId })
          }
        />
      </div>
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">
          Or paste a YouTube / Vimeo link
        </span>
        <input
          className="w-full rounded border px-2 py-1 font-mono text-xs"
          placeholder="https://www.youtube.com/watch?v=… or Vimeo URL"
          value={isFile ? "" : block.videoUrl ?? ""}
          onChange={(e) =>
            onChange({
              videoUrl: e.target.value || undefined,
              videoTenantImageId: undefined,
            })
          }
        />
      </div>
      {block.videoUrl ? (
        <button
          type="button"
          className="text-xs font-medium text-red-600 hover:underline"
          onClick={() => void removeVideo()}
        >
          Remove video
        </button>
      ) : null}
    </div>
  );
}

export function BlockFields({
  block,
  onChange,
  landingPageId,
  canPurgeTenantImages,
  templateId,
}: {
  block: LandingBlock;
  onChange: (next: Partial<LandingBlock>) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
}) {
  switch (block.type) {
    case "hero":
      return (
        <HeroEditorFields
          block={block}
          onChange={onChange}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
          templateId={templateId}
        />
      );
    case "feature-grid":
      return (
        <FeatureItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
        />
      );
    case "package-grid":
      return (
        <PackageGridItemsEditor
          heading={block.heading ?? ""}
          subheading={block.subheading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onSubheading={(subheading) => onChange({ subheading: subheading.trim() || undefined })}
          onItems={(items) => onChange({ items })}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
          templateId={templateId}
        />
      );
    case "section-nav":
      return (
        <SectionNavItemsEditor items={block.items} onItems={(items) => onChange({ items })} />
      );
    case "image-text":
      return imageTextUsesMultiColumn(block) ? (
        <ImageTextItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
          templateId={templateId}
          blockSourceKey={block.sourceKey}
        />
      ) : (
        <div className="space-y-2 text-sm">
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Heading"
            value={block.heading ?? ""}
            onChange={(e) => onChange({ heading: e.target.value })}
          />
          <textarea
            className="w-full rounded border px-2 py-1"
            rows={3}
            value={block.body ?? ""}
            onChange={(e) => onChange({ body: e.target.value })}
          />
          <ImageUploadZone
            context="page"
            landingPageId={landingPageId}
            previousImageId={block.imageTenantImageId}
            previewUrl={block.imageUrl}
            deletePreviousAfterReplace={canPurgeTenantImages}
            onUploaded={(r) =>
              onChange({
                imageUrl: r.url,
                imageTenantImageId: r.imageId,
              })
            }
            hint={getImageTextUploadHint(templateId, block.sourceKey)}
          />
          <input
            className="w-full rounded border px-2 py-1 font-mono text-xs"
            placeholder="Or paste image URL"
            value={block.imageUrl ?? ""}
            onChange={(e) =>
              onChange({
                imageUrl: e.target.value || undefined,
                imageTenantImageId: undefined,
              })
            }
          />
          <select
            value={block.side ?? "left"}
            onChange={(e) => onChange({ side: e.target.value as "left" | "right" })}
            className="w-full rounded border px-2 py-1"
          >
            <option value="left">Image left</option>
            <option value="right">Image right</option>
          </select>
          {block.imageUrl ? (
            <div className="rounded border border-neutral-200 bg-neutral-50 p-3">
              <LandingImageDisplayPickers
                fit={block.imageObjectFit}
                position={block.imageObjectPosition}
                onFit={(imageObjectFit) => onChange({ imageObjectFit })}
                onPosition={(imageObjectPosition) => onChange({ imageObjectPosition })}
              />
            </div>
          ) : null}
          <button
            type="button"
            className="w-full rounded border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            onClick={() =>
              onChange({
                items: [
                  {
                    heading: block.heading ?? "",
                    body: block.body ?? "",
                    imageUrl: block.imageUrl,
                    imageTenantImageId: block.imageTenantImageId,
                    imageObjectFit: block.imageObjectFit,
                    imageObjectPosition: block.imageObjectPosition,
                  },
                  { heading: "", body: "" },
                ],
              })
            }
          >
            Add another column (multi layout)
          </button>
        </div>
      );
    case "video":
      return (
        <VideoEditorFields
          block={block}
          onChange={onChange}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
        />
      );
    case "bullet-list":
      return (
        <div className="space-y-2 text-sm">
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Heading"
            value={block.heading ?? ""}
            onChange={(e) => onChange({ heading: e.target.value })}
          />
          {block.items.map((item, i) => (
            <div key={i} className="flex gap-1">
              <input
                className="min-w-0 flex-1 rounded border px-2 py-1"
                value={item}
                onChange={(e) => {
                  const items = [...block.items];
                  items[i] = e.target.value;
                  onChange({ items });
                }}
              />
              <button
                type="button"
                className="rounded border px-2 text-red-600"
                onClick={() => onChange({ items: block.items.filter((_, j) => j !== i) })}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-xs text-emerald-700"
            onClick={() => onChange({ items: [...block.items, ""] })}
          >
            + Add bullet
          </button>
        </div>
      );
    case "usecases":
      return (
        <UseCaseItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
        />
      );
    case "testimonials":
      return (
        <TestimonialItemsEditor
          heading={block.heading ?? ""}
          asideCaption={block.asideCaption ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onAsideCaption={(asideCaption) =>
            onChange({ asideCaption: asideCaption.trim() || undefined })
          }
          onItems={(items) => onChange({ items })}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
          templateId={templateId}
        />
      );
    case "faq":
      return (
        <FaqItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
        />
      );
    case "cta":
      return (
        <div className="space-y-2 text-sm">
          <input
            className="w-full rounded border px-2 py-1"
            value={block.heading}
            onChange={(e) => onChange({ heading: e.target.value })}
          />
          <textarea
            className="w-full rounded border px-2 py-1"
            rows={2}
            value={block.body ?? ""}
            onChange={(e) => onChange({ body: e.target.value })}
          />
          <ShowProductPriceToggle
            checked={block.showProductPrice === true}
            onChange={(showProductPrice) =>
              onChange({ showProductPrice: showProductPrice ? true : undefined })
            }
          />
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Button label"
            value={block.ctaLabel}
            onChange={(e) => onChange({ ctaLabel: e.target.value })}
          />
        </div>
      );
    case "checkout": {
      const removeCheckoutProductImage = async () => {
        if (block.productImageTenantImageId && canPurgeTenantImages) {
          await deleteTenantImageClient(block.productImageTenantImageId);
        }
        onChange({
          productImageUrl: undefined,
          productImageTenantImageId: undefined,
        });
      };

      return (
        <div className="space-y-3 text-sm">
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Section heading"
            value={block.heading ?? ""}
            onChange={(e) => onChange({ heading: e.target.value })}
          />
          <label className="flex items-center gap-2">
            <span>Layout:</span>
            <select
              value={block.layout}
              onChange={(e) => onChange({ layout: e.target.value as "inline" | "drawer" })}
              className="rounded border px-2 py-1"
            >
              <option value="inline">Inline form</option>
              <option value="drawer">Drawer cart</option>
            </select>
          </label>

          <div>
            <span className="mb-1 block text-xs font-medium text-neutral-600">Checkout ribbon (Flash Deal frame)</span>
            <input
              className="w-full rounded border px-2 py-1 text-xs"
              placeholder="Small caps line above checkout (default: Secure checkout)"
              value={block.ribbonHeading ?? ""}
              onChange={(e) => onChange({ ribbonHeading: e.target.value.trim() || undefined })}
            />
          </div>

          <div>
            <span className="mb-1 block text-xs font-medium text-neutral-600">Checkout product photo</span>
            <p className="mb-1.5 text-xs leading-snug text-neutral-500">
              Shown beside the product name in the checkout summary and in the drawer cart. Leave empty to use the
              linked catalog product&apos;s first image.
            </p>
            <ImageUploadZone
              context="page"
              landingPageId={landingPageId}
              previousImageId={block.productImageTenantImageId}
              previewUrl={block.productImageUrl}
              deletePreviousAfterReplace={canPurgeTenantImages}
              onUploaded={(r) =>
                onChange({
                  productImageUrl: r.url,
                  productImageTenantImageId: r.imageId,
                })
              }
              hint={getCheckoutProductImageUploadHint()}
              chooseLabel="Choose product photo"
            />
            <input
              className="mt-2 w-full rounded border border-neutral-300 px-2 py-1.5 font-mono text-xs"
              placeholder="Or paste image URL"
              value={block.productImageUrl ?? ""}
              onChange={(e) =>
                onChange({
                  productImageUrl: e.target.value || undefined,
                  productImageTenantImageId: undefined,
                })
              }
            />
            {block.productImageUrl ? (
              <button
                type="button"
                className="mt-2 text-xs font-medium text-red-600 hover:underline"
                onClick={() => void removeCheckoutProductImage()}
              >
                Remove image
              </button>
            ) : null}
          </div>
        </div>
      );
    }
    case "logo-strip":
      return (
        <LogoStripItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          sourceKey={block.sourceKey}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
          landingPageId={landingPageId}
          canPurgeTenantImages={canPurgeTenantImages}
          templateId={templateId}
        />
      );
    case "metrics":
      return (
        <MetricsItemsEditor
          heading={block.heading ?? ""}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onItems={(items) => onChange({ items })}
        />
      );
    case "integrations":
      return (
        <IntegrationsItemsEditor
          heading={block.heading ?? ""}
          categories={block.categories ?? []}
          items={block.items}
          onHeading={(heading) => onChange({ heading })}
          onCategories={(categories) =>
            onChange({ categories: categories.length > 0 ? categories : undefined })
          }
          onItems={(items) => onChange({ items })}
        />
      );
    case "comparison":
      return (
        <ComparisonEditor
          heading={block.heading ?? ""}
          subheading={block.subheading ?? ""}
          criteriaColumnLabel={block.criteriaColumnLabel ?? ""}
          columns={block.columns}
          rows={block.rows}
          onHeading={(heading) => onChange({ heading })}
          onSubheading={(subheading) => onChange({ subheading: subheading.trim() || undefined })}
          onCriteriaColumnLabel={(criteriaColumnLabel) =>
            onChange({ criteriaColumnLabel: criteriaColumnLabel.trim() || undefined })
          }
          onColumns={(columns) => onChange({ columns })}
          onRows={(rows) => onChange({ rows })}
        />
      );
    case "product-price":
      return (
        <div className="space-y-2 text-sm">
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Heading (optional)"
            value={block.heading ?? ""}
            onChange={(e) => onChange({ heading: e.target.value.trim() || undefined })}
          />
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Caption under price (optional)"
            value={block.caption ?? ""}
            onChange={(e) => onChange({ caption: e.target.value.trim() || undefined })}
          />
          <p className="text-xs leading-snug text-neutral-500">
            Sale price and compare (original) price come from the linked product in the product editor.
          </p>
        </div>
      );
    default:
      return null;
  }
}

function SectionNavItemsEditor({
  items,
  onItems,
}: {
  items: SectionNavItem[];
  onItems: (items: SectionNavItem[]) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <p className="text-xs text-neutral-500">
        Targets must match another block&apos;s <code className="rounded bg-neutral-100 px-0.5">sourceKey</code>{" "}
        (scroll anchors use <code className="rounded bg-neutral-100 px-0.5">#lp-…</code>). Enable &quot;Link to
        checkout&quot; for <code className="rounded bg-neutral-100 px-0.5">#checkout-…</code>.
      </p>
      {items.map((it, i) => {
        const isCheckout = "targetCheckout" in it && it.targetCheckout === true;
        const sourceKey =
          !isCheckout && "targetSourceKey" in it ? it.targetSourceKey : "";
        return (
          <div key={i} className="flex flex-wrap items-end gap-2 rounded border border-neutral-100 p-2">
            <label className="flex min-w-[120px] flex-1 flex-col gap-0.5">
              <span className="text-xs text-neutral-500">Label</span>
              <input
                className="rounded border px-2 py-1"
                value={it.label}
                onChange={(e) => {
                  const next = [...items];
                  next[i] = isCheckout
                    ? { label: e.target.value, targetCheckout: true }
                    : { label: e.target.value, targetSourceKey: sourceKey };
                  onItems(next);
                }}
              />
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs whitespace-nowrap">
              <input
                type="checkbox"
                checked={isCheckout}
                onChange={(e) => {
                  const next = [...items];
                  if (e.target.checked) {
                    next[i] = { label: it.label, targetCheckout: true };
                  } else {
                    next[i] = { label: it.label, targetSourceKey: sourceKey || "highlights" };
                  }
                  onItems(next);
                }}
              />
              Checkout
            </label>
            {!isCheckout ? (
              <label className="flex min-w-[120px] flex-1 flex-col gap-0.5">
                <span className="text-xs text-neutral-500">sourceKey</span>
                <input
                  className="rounded border px-2 py-1 font-mono text-xs"
                  value={sourceKey}
                  onChange={(e) => {
                    const next = [...items];
                    next[i] = { label: it.label, targetSourceKey: e.target.value };
                    onItems(next);
                  }}
                />
              </label>
            ) : null}
            <button
              type="button"
              className="shrink-0 rounded border px-2 py-1 text-red-600"
              onClick={() => onItems(items.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { label: "", targetSourceKey: "highlights" }])}
      >
        + Add link
      </button>
    </div>
  );
}

function ImageTextItemsEditor({
  heading,
  items,
  onHeading,
  onItems,
  landingPageId,
  canPurgeTenantImages,
  templateId,
  blockSourceKey,
}: {
  heading: string;
  items: ImageTextItem[];
  onHeading: (h: string) => void;
  onItems: (items: ImageTextItem[]) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
  blockSourceKey?: string;
}) {
  async function removeItemImage(i: number) {
    const it = items[i];
    if (it?.imageTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(it.imageTenantImageId);
    }
    const next = [...items];
    next[i] = {
      ...next[i],
      imageUrl: undefined,
      imageTenantImageId: undefined,
      imageObjectFit: undefined,
      imageObjectPosition: undefined,
    };
    onItems(next);
  }

  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      <p className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-[11px] leading-snug text-neutral-600">
        Multiple image + text columns shown side by side. Each column has its own image, heading, and body.
      </p>
      {items.map((it, i) => (
        <div key={i} className="rounded border border-neutral-100 p-2">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-neutral-600">Column {i + 1}</span>
            {items.length > 1 ? (
              <button
                type="button"
                className="text-xs font-medium text-red-600 hover:underline"
                onClick={() => onItems(items.filter((_, j) => j !== i))}
              >
                Remove column
              </button>
            ) : null}
          </div>
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            placeholder="Heading"
            value={it.heading ?? ""}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], heading: e.target.value };
              onItems(next);
            }}
          />
          <textarea
            className="mb-2 w-full rounded border px-2 py-1"
            rows={3}
            placeholder="Body text"
            value={it.body}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], body: e.target.value };
              onItems(next);
            }}
          />
          <ImageUploadZone
            context="page"
            landingPageId={landingPageId}
            previousImageId={it.imageTenantImageId}
            previewUrl={it.imageUrl}
            deletePreviousAfterReplace={canPurgeTenantImages}
            onUploaded={(r) => {
              const next = [...items];
              next[i] = { ...next[i], imageUrl: r.url, imageTenantImageId: r.imageId };
              onItems(next);
            }}
            hint={getImageTextUploadHint(templateId, blockSourceKey)}
          />
          {it.imageUrl ? (
            <div className="mt-2 rounded border border-neutral-200 bg-neutral-50 p-3">
              <LandingImageDisplayPickers
                fit={it.imageObjectFit}
                position={it.imageObjectPosition}
                onFit={(imageObjectFit) => {
                  const next = [...items];
                  next[i] = { ...next[i], imageObjectFit };
                  onItems(next);
                }}
                onPosition={(imageObjectPosition) => {
                  const next = [...items];
                  next[i] = { ...next[i], imageObjectPosition };
                  onItems(next);
                }}
              />
              <button
                type="button"
                className="mt-2 text-xs font-medium text-red-600 hover:underline"
                onClick={() => void removeItemImage(i)}
              >
                Remove image
              </button>
            </div>
          ) : null}
        </div>
      ))}
      <button
        type="button"
        className="w-full rounded border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
        onClick={() => onItems([...items, { heading: "", body: "" }])}
      >
        Add image + text column
      </button>
    </div>
  );
}

function PackageGridItemsEditor({
  heading,
  subheading,
  items,
  onHeading,
  onSubheading,
  onItems,
  landingPageId,
  canPurgeTenantImages,
  templateId,
}: {
  heading: string;
  subheading: string;
  items: Extract<LandingBlock, { type: "package-grid" }>["items"];
  onHeading: (h: string) => void;
  onSubheading: (s: string) => void;
  onItems: (items: Extract<LandingBlock, { type: "package-grid" }>["items"]) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
}) {
  async function removeItemImage(i: number) {
    const it = items[i];
    if (it?.imageTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(it.imageTenantImageId);
    }
    const next = [...items];
    next[i] = {
      ...next[i],
      imageUrl: undefined,
      imageTenantImageId: undefined,
      imageObjectFit: undefined,
      imageObjectPosition: undefined,
    };
    onItems(next);
  }

  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      <input
        className="w-full rounded border px-2 py-1 text-xs"
        placeholder="Optional subtitle (e.g. scroll hint on Flash Deal bundle rail)"
        value={subheading}
        onChange={(e) => onSubheading(e.target.value)}
      />
      <p className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-[11px] leading-snug text-neutral-600">
        Optional photo per card — when set, the tile shows your image in a fixed frame (like the hero banner). Leave empty to
        keep the emoji / text-only card.
      </p>
      {items.map((it, i) => {
        const hasImage = Boolean(it.imageUrl?.trim());
        return (
          <div key={i} className="rounded border border-neutral-100 p-2">
            <input
              className="mb-1 w-full rounded border px-2 py-1 font-mono text-sm"
              placeholder="Emoji / icon (optional, shown when no photo)"
              value={it.icon ?? ""}
              onChange={(e) => {
                const next = [...items];
                const v = e.target.value.trim();
                next[i] = { ...next[i], icon: v || undefined };
                onItems(next);
              }}
            />
            <input
              className="mb-1 w-full rounded border px-2 py-1"
              placeholder="Title"
              value={it.title}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], title: e.target.value };
                onItems(next);
              }}
            />
            <textarea
              className="w-full rounded border px-2 py-1"
              rows={2}
              placeholder="Body (price line + detail)"
              value={it.body}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], body: e.target.value };
                onItems(next);
              }}
            />
            <div className="mt-2 border-t border-neutral-100 pt-2">
              <span className="mb-1 block text-xs font-medium text-neutral-600">Pack photo (optional)</span>
              <ImageUploadZone
                context="page"
                landingPageId={landingPageId}
                previousImageId={it.imageTenantImageId}
                previewUrl={it.imageUrl}
                deletePreviousAfterReplace={canPurgeTenantImages}
                onUploaded={(r) => {
                  const next = [...items];
                  next[i] = {
                    ...next[i],
                    imageUrl: r.url,
                    imageTenantImageId: r.imageId,
                  };
                  onItems(next);
                }}
                hint={getPackageGridCardUploadHint(templateId)}
                chooseLabel="Upload pack photo"
              />
              <input
                className="mt-2 w-full rounded border px-2 py-1 font-mono text-xs"
                placeholder="Or paste image URL"
                value={it.imageUrl ?? ""}
                onChange={(e) => {
                  const next = [...items];
                  const v = e.target.value.trim();
                  next[i] = {
                    ...next[i],
                    imageUrl: v || undefined,
                    imageTenantImageId: undefined,
                  };
                  onItems(next);
                }}
              />
              {hasImage ? (
                <div className="mt-2 space-y-2">
                  <button
                    type="button"
                    className="text-xs font-medium text-red-600 hover:underline"
                    onClick={() => void removeItemImage(i)}
                  >
                    Remove photo & crop settings
                  </button>
                  <div className="rounded border border-neutral-200 bg-white p-3">
                    <LandingImageDisplayPickers
                      fit={it.imageObjectFit}
                      position={it.imageObjectPosition}
                      onFit={(imageObjectFit) => {
                        const next = [...items];
                        next[i] = { ...next[i], imageObjectFit };
                        onItems(next);
                      }}
                      onPosition={(imageObjectPosition) => {
                        const next = [...items];
                        next[i] = { ...next[i], imageObjectPosition };
                        onItems(next);
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="mt-2 text-xs text-red-600"
              onClick={() => onItems(items.filter((_, j) => j !== i))}
            >
              Remove card
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() =>
          onItems([
            ...items,
            { title: "New pack", body: "৳0\nDetails line", icon: "📦" },
          ])
        }
      >
        + Add pack / pick
      </button>
    </div>
  );
}

function FeatureItemsEditor({
  heading,
  items,
  onHeading,
  onItems,
}: {
  heading: string;
  items: { icon?: string; title: string; body: string }[];
  onHeading: (h: string) => void;
  onItems: (items: { icon?: string; title: string; body: string }[]) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      {items.map((it, i) => (
        <div key={i} className="rounded border border-neutral-100 p-2">
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            placeholder="Title"
            value={it.title}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], title: e.target.value };
              onItems(next);
            }}
          />
          <textarea
            className="w-full rounded border px-2 py-1"
            rows={2}
            placeholder="Body"
            value={it.body}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], body: e.target.value };
              onItems(next);
            }}
          />
          <button
            type="button"
            className="mt-1 text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { title: "", body: "" }])}
      >
        + Add feature
      </button>
    </div>
  );
}

function UseCaseItemsEditor({
  heading,
  items,
  onHeading,
  onItems,
}: {
  heading: string;
  items: { title: string; body: string }[];
  onHeading: (h: string) => void;
  onItems: (items: { title: string; body: string }[]) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      {items.map((it, i) => (
        <div key={i} className="rounded border p-2">
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            value={it.title}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], title: e.target.value };
              onItems(next);
            }}
          />
          <textarea
            className="w-full rounded border px-2 py-1"
            rows={2}
            value={it.body}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], body: e.target.value };
              onItems(next);
            }}
          />
          <button
            type="button"
            className="text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="text-xs text-emerald-700" onClick={() => onItems([...items, { title: "", body: "" }])}>
        + Add use case
      </button>
    </div>
  );
}

function TestimonialItemsEditor({
  heading,
  asideCaption,
  items,
  onHeading,
  onAsideCaption,
  onItems,
  landingPageId,
  canPurgeTenantImages,
  templateId,
}: {
  heading: string;
  asideCaption: string;
  items: Extract<LandingBlock, { type: "testimonials" }>["items"];
  onHeading: (h: string) => void;
  onAsideCaption: (s: string) => void;
  onItems: (items: Extract<LandingBlock, { type: "testimonials" }>["items"]) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
}) {
  async function removeItemImage(i: number) {
    const it = items[i];
    if (it?.imageTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(it.imageTenantImageId);
    }
    const next = [...items];
    next[i] = {
      ...next[i],
      imageUrl: undefined,
      imageTenantImageId: undefined,
    };
    onItems(next);
  }

  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
        placeholder="Section heading"
      />
      <input
        className="w-full rounded border px-2 py-1 text-xs"
        placeholder="Optional side label (e.g. Verified buyers on Flash Deal)"
        value={asideCaption}
        onChange={(e) => onAsideCaption(e.target.value)}
      />
      <p className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-[11px] leading-snug text-neutral-600">
        Per review: upload a <strong>screenshot</strong> — then quoted text is hidden on the storefront; remove the image to
        show written reviews again. Optional name caption works for both modes.
      </p>
      {items.map((it, i) => {
        const hasImage = Boolean(it.imageUrl?.trim());
        return (
          <div key={i} className="rounded border p-2">
            <div className="mb-2">
              <span className="mb-1 block text-xs font-medium text-neutral-600">Review image (optional)</span>
              <ImageUploadZone
                context="page"
                landingPageId={landingPageId}
                previousImageId={it.imageTenantImageId}
                previewUrl={it.imageUrl}
                deletePreviousAfterReplace={canPurgeTenantImages}
                onUploaded={(r) => {
                  const next = [...items];
                  next[i] = {
                    ...next[i],
                    imageUrl: r.url,
                    imageTenantImageId: r.imageId,
                  };
                  onItems(next);
                }}
                hint={getTestimonialReviewImageUploadHint(templateId)}
                chooseLabel="Upload review image"
              />
              <input
                className="mt-1 w-full rounded border px-2 py-1 font-mono text-xs"
                placeholder="Or paste image URL"
                value={it.imageUrl ?? ""}
                onChange={(e) => {
                  const next = [...items];
                  const v = e.target.value.trim();
                  next[i] = {
                    ...next[i],
                    imageUrl: v || undefined,
                    imageTenantImageId: v ? next[i].imageTenantImageId : undefined,
                  };
                  onItems(next);
                }}
              />
              {it.imageUrl ? (
                <button
                  type="button"
                  className="mt-1 text-xs font-medium text-red-600 hover:underline"
                  onClick={() => void removeItemImage(i)}
                >
                  Remove image
                </button>
              ) : null}
            </div>

            <input
              className="mb-1 w-full rounded border px-2 py-1"
              placeholder="Name / caption (optional for image reviews)"
              value={it.name}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], name: e.target.value };
                onItems(next);
              }}
            />
            {hasImage ? null : (
              <>
                <textarea
                  className="w-full rounded border px-2 py-1"
                  rows={2}
                  placeholder="Written review"
                  value={it.body}
                  onChange={(e) => {
                    const next = [...items];
                    next[i] = { ...next[i], body: e.target.value };
                    onItems(next);
                  }}
                />
                <input
                  type="number"
                  min={0}
                  max={5}
                  className="mt-1 w-20 rounded border px-2 py-1"
                  placeholder="Rating"
                  value={it.rating ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    const v = e.target.value === "" ? undefined : Number(e.target.value);
                    next[i] = { ...next[i], rating: v };
                    onItems(next);
                  }}
                />
              </>
            )}

            <button
              type="button"
              className="mt-2 text-xs text-red-600"
              onClick={() => {
                if (it.imageTenantImageId && canPurgeTenantImages) {
                  void deleteTenantImageClient(it.imageTenantImageId);
                }
                onItems(items.filter((_, j) => j !== i));
              }}
            >
              Remove testimonial
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { name: "", body: "" }])}
      >
        + Add testimonial
      </button>
    </div>
  );
}

function FaqItemsEditor({
  heading,
  items,
  onHeading,
  onItems,
}: {
  heading: string;
  items: { q: string; a: string }[];
  onHeading: (h: string) => void;
  onItems: (items: { q: string; a: string }[]) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      {items.map((it, i) => (
        <div key={i} className="rounded border p-2">
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            placeholder="Question"
            value={it.q}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], q: e.target.value };
              onItems(next);
            }}
          />
          <textarea
            className="w-full rounded border px-2 py-1"
            rows={2}
            placeholder="Answer"
            value={it.a}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], a: e.target.value };
              onItems(next);
            }}
          />
          <button
            type="button"
            className="text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="text-xs text-emerald-700" onClick={() => onItems([...items, { q: "", a: "" }])}>
        + Add FAQ
      </button>
    </div>
  );
}

function LogoStripItemsEditor({
  heading,
  items,
  sourceKey,
  onHeading,
  onItems,
  landingPageId,
  canPurgeTenantImages,
  templateId,
}: {
  heading: string;
  items: Extract<LandingBlock, { type: "logo-strip" }>["items"];
  sourceKey?: string;
  onHeading: (h: string) => void;
  onItems: (items: Extract<LandingBlock, { type: "logo-strip" }>["items"]) => void;
  landingPageId: string;
  canPurgeTenantImages: boolean;
  templateId?: string | null;
}) {
  const isTrustPromise =
    templateId === "story-commerce-experience" && sourceKey === "trust-promise";

  async function removeItemImage(i: number) {
    const it = items[i];
    if (it?.imageTenantImageId && canPurgeTenantImages) {
      await deleteTenantImageClient(it.imageTenantImageId);
    }
    const next = [...items];
    next[i] = {
      ...next[i],
      imageUrl: undefined,
      imageTenantImageId: undefined,
    };
    onItems(next);
  }

  return (
    <div className="space-y-2 text-sm">
      <p className="whitespace-pre-line rounded border border-neutral-200 bg-neutral-50 px-2 py-2 text-[11px] leading-snug text-neutral-600">
        {getLogoStripUrlGuidance(templateId, sourceKey)}
      </p>
      <input
        className="w-full rounded border px-2 py-1"
        placeholder={
          isTrustPromise ? "Section heading (e.g. Our promise on every pack)" : "Section heading (e.g. Trusted by teams at)"
        }
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      {items.map((it, i) => (
        <div key={i} className="rounded border border-neutral-100 p-2">
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            placeholder={isTrustPromise ? "Promise label" : "Company name"}
            value={it.name}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], name: e.target.value };
              onItems(next);
            }}
          />
          <div className="mt-2 border-t border-neutral-100 pt-2">
            <span className="mb-1 block text-xs font-medium text-neutral-600">
              {isTrustPromise ? "Icon (optional)" : "Logo (optional)"}
            </span>
            <ImageUploadZone
              context="page"
              landingPageId={landingPageId}
              previousImageId={it.imageTenantImageId}
              previewUrl={it.imageUrl}
              deletePreviousAfterReplace={canPurgeTenantImages}
              onUploaded={(r) => {
                const next = [...items];
                next[i] = {
                  ...next[i],
                  imageUrl: r.url,
                  imageTenantImageId: r.imageId,
                };
                onItems(next);
              }}
              hint={getLogoStripItemUploadHint(templateId, sourceKey)}
              chooseLabel={isTrustPromise ? "Upload icon" : "Upload logo"}
            />
            <input
              className="mt-2 w-full rounded border px-2 py-1 font-mono text-xs"
              placeholder="Or paste image URL"
              value={it.imageUrl ?? ""}
              onChange={(e) => {
                const next = [...items];
                const v = e.target.value.trim();
                next[i] = {
                  ...next[i],
                  imageUrl: v || undefined,
                  imageTenantImageId: undefined,
                };
                onItems(next);
              }}
            />
            {it.imageUrl ? (
              <button
                type="button"
                className="mt-1 text-xs font-medium text-red-600 hover:underline"
                onClick={() => void removeItemImage(i)}
              >
                Remove image
              </button>
            ) : null}
          </div>
          {!isTrustPromise ? (
            <input
              className="mt-2 w-full rounded border px-2 py-1 font-mono text-xs"
              placeholder="Link URL (optional)"
              value={it.href ?? ""}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], href: e.target.value || undefined };
                onItems(next);
              }}
            />
          ) : null}
          <button
            type="button"
            className="mt-1 text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { name: "" }])}
      >
        {isTrustPromise ? "+ Add promise" : "+ Add logo"}
      </button>
    </div>
  );
}

function MetricsItemsEditor({
  heading,
  items,
  onHeading,
  onItems,
}: {
  heading: string;
  items: { value: string; label: string; suffix?: string }[];
  onHeading: (h: string) => void;
  onItems: (items: { value: string; label: string; suffix?: string }[]) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading (e.g. By the numbers)"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      {items.map((it, i) => (
        <div key={i} className="rounded border border-neutral-100 p-2">
          <div className="mb-1 flex gap-1">
            <input
              className="min-w-0 flex-1 rounded border px-2 py-1"
              placeholder="Value (e.g. 99.99)"
              value={it.value}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], value: e.target.value };
                onItems(next);
              }}
            />
            <input
              className="w-20 rounded border px-2 py-1"
              placeholder="Suffix"
              value={it.suffix ?? ""}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], suffix: e.target.value || undefined };
                onItems(next);
              }}
            />
          </div>
          <input
            className="w-full rounded border px-2 py-1"
            placeholder="Label (e.g. Uptime)"
            value={it.label}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], label: e.target.value };
              onItems(next);
            }}
          />
          <button
            type="button"
            className="mt-1 text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { value: "", label: "" }])}
      >
        + Add metric
      </button>
    </div>
  );
}

function IntegrationsItemsEditor({
  heading,
  categories,
  items,
  onHeading,
  onCategories,
  onItems,
}: {
  heading: string;
  categories: string[];
  items: { name: string; imageUrl?: string; category?: string }[];
  onHeading: (h: string) => void;
  onCategories: (c: string[]) => void;
  onItems: (items: { name: string; imageUrl?: string; category?: string }[]) => void;
}) {
  // Stored as a single comma-separated string for lightweight editing;
  // split+trim only on blur/commit to avoid destroying partial input.
  return (
    <div className="space-y-2 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading (e.g. Works with your stack)"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-600">
          Category tabs (comma separated, optional)
        </span>
        <input
          className="w-full rounded border px-2 py-1"
          placeholder="Productivity, Analytics, Comms"
          value={categories.join(", ")}
          onChange={(e) =>
            onCategories(
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s.length > 0),
            )
          }
        />
      </div>
      {items.map((it, i) => (
        <div key={i} className="rounded border border-neutral-100 p-2">
          <input
            className="mb-1 w-full rounded border px-2 py-1"
            placeholder="Integration name"
            value={it.name}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], name: e.target.value };
              onItems(next);
            }}
          />
          <input
            className="mb-1 w-full rounded border px-2 py-1 font-mono text-xs"
            placeholder="Logo image URL (optional)"
            value={it.imageUrl ?? ""}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], imageUrl: e.target.value || undefined };
              onItems(next);
            }}
          />
          {categories.length > 0 ? (
            <select
              className="w-full rounded border px-2 py-1"
              value={it.category ?? ""}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], category: e.target.value || undefined };
                onItems(next);
              }}
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="w-full rounded border px-2 py-1"
              placeholder="Category (optional)"
              value={it.category ?? ""}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], category: e.target.value || undefined };
                onItems(next);
              }}
            />
          )}
          <button
            type="button"
            className="mt-1 text-xs text-red-600"
            onClick={() => onItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-xs text-emerald-700"
        onClick={() => onItems([...items, { name: "" }])}
      >
        + Add integration
      </button>
    </div>
  );
}

function ComparisonEditor({
  heading,
  subheading,
  criteriaColumnLabel,
  columns,
  rows,
  onHeading,
  onSubheading,
  onCriteriaColumnLabel,
  onColumns,
  onRows,
}: {
  heading: string;
  subheading: string;
  criteriaColumnLabel: string;
  columns: { label: string; isUs?: boolean }[];
  rows: { feature: string; values: boolean[] }[];
  onHeading: (h: string) => void;
  onSubheading: (s: string) => void;
  onCriteriaColumnLabel: (s: string) => void;
  onColumns: (columns: { label: string; isUs?: boolean }[]) => void;
  onRows: (rows: { feature: string; values: boolean[] }[]) => void;
}) {
  // Any row/column edit must keep `values.length === columns.length`
  // so renderers can index safely without defensive padding.
  function addColumn() {
    const nextColumns = [...columns, { label: "New column" }];
    const nextRows = rows.map((r) => ({ ...r, values: [...r.values, false] }));
    onColumns(nextColumns);
    onRows(nextRows);
  }

  function removeColumn(i: number) {
    const nextColumns = columns.filter((_, j) => j !== i);
    const nextRows = rows.map((r) => ({
      ...r,
      values: r.values.filter((_, j) => j !== i),
    }));
    onColumns(nextColumns);
    onRows(nextRows);
  }

  function addRow() {
    onRows([
      ...rows,
      { feature: "New feature", values: columns.map(() => false) },
    ]);
  }

  return (
    <div className="space-y-3 text-sm">
      <input
        className="w-full rounded border px-2 py-1"
        placeholder="Section heading (e.g. Why teams switch to us)"
        value={heading}
        onChange={(e) => onHeading(e.target.value)}
      />
      <input
        className="w-full rounded border px-2 py-1 text-xs"
        placeholder="Optional intro line under heading"
        value={subheading}
        onChange={(e) => onSubheading(e.target.value)}
      />
      <input
        className="w-full rounded border px-2 py-1 text-xs"
        placeholder="First column header (default: Criteria)"
        value={criteriaColumnLabel}
        onChange={(e) => onCriteriaColumnLabel(e.target.value)}
      />

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-600">Columns</span>
          <button
            type="button"
            className="text-xs text-emerald-700"
            onClick={addColumn}
          >
            + Add column
          </button>
        </div>
        <div className="space-y-1">
          {columns.map((col, i) => (
            <div key={i} className="flex items-center gap-1">
              <input
                className="min-w-0 flex-1 rounded border px-2 py-1"
                placeholder="Column label"
                value={col.label}
                onChange={(e) => {
                  const next = [...columns];
                  next[i] = { ...next[i], label: e.target.value };
                  onColumns(next);
                }}
              />
              <label className="flex shrink-0 items-center gap-1 rounded border border-neutral-200 px-2 py-1 text-xs">
                <input
                  type="checkbox"
                  checked={col.isUs === true}
                  onChange={(e) => {
                    const next = columns.map((c, j) =>
                      j === i
                        ? e.target.checked
                          ? { ...c, isUs: true as const }
                          : { label: c.label }
                        : // Only one column should be flagged as "us"; untoggle
                          // siblings when a new column is marked.
                          e.target.checked
                          ? { label: c.label }
                          : c,
                    );
                    onColumns(next);
                  }}
                />
                Us
              </label>
              <button
                type="button"
                className="shrink-0 rounded border px-2 py-1 text-xs text-red-600"
                onClick={() => removeColumn(i)}
                disabled={columns.length <= 1}
                title={columns.length <= 1 ? "At least one column required" : "Remove column"}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-600">Rows</span>
          <button
            type="button"
            className="text-xs text-emerald-700"
            onClick={addRow}
          >
            + Add row
          </button>
        </div>
        <div className="space-y-2">
          {rows.map((row, ri) => (
            <div
              key={ri}
              className="rounded border border-neutral-100 p-2"
            >
              <input
                className="mb-1 w-full rounded border px-2 py-1"
                placeholder="Feature name"
                value={row.feature}
                onChange={(e) => {
                  const next = [...rows];
                  next[ri] = { ...next[ri], feature: e.target.value };
                  onRows(next);
                }}
              />
              <div className="flex flex-wrap gap-3">
                {columns.map((col, ci) => (
                  <label
                    key={ci}
                    className="flex items-center gap-1 text-xs text-neutral-700"
                  >
                    <input
                      type="checkbox"
                      checked={row.values[ci] === true}
                      onChange={(e) => {
                        const next = [...rows];
                        const values = [...next[ri].values];
                        values[ci] = e.target.checked;
                        next[ri] = { ...next[ri], values };
                        onRows(next);
                      }}
                    />
                    <span className="max-w-[8rem] truncate">{col.label || `Col ${ci + 1}`}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="mt-1 text-xs text-red-600"
                onClick={() => onRows(rows.filter((_, j) => j !== ri))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
