"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Eye,
  Monitor,
  Package,
  PanelTop,
  PanelRightOpen,
  Pencil,
  Redo2,
  Save,
  Smartphone,
  Undo2,
} from "lucide-react";

import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import type { LandingProduct, LandingSettings } from "@/components/landing/types";
import { syncDefaultVariantPrice } from "@/lib/landing-product-deal-copy";
import {
  insertBlockIntoList,
  parseBlocks,
  type LandingBlock,
  type LandingBlockType,
  type LandingSeo,
  type LandingTheme,
  type AnnouncementBarEditorState,
  announcementBarEditorStateFromParsed,
  announcementBarForPreview,
  serializeAnnouncementBar,
} from "@/lib/landing-blocks";
import {
  setByPath,
  appendArrayItem,
  removeArrayItemAt,
} from "@/lib/landing-block-field-path";
import { useBlockHistory } from "@/components/admin/landing-editor/useBlockHistory";
import {
  EditControllerProvider,
  type EditControllerValue,
  type ImageEditRequest,
  type VideoEditRequest,
} from "@/components/landing-builder/edit/EditController";
import { ImageEditorModal } from "@/components/landing-builder/edit/ImageEditorModal";
import { VideoEditorModal } from "@/components/landing-builder/edit/VideoEditorModal";
import { TemplateProductEditorModal } from "@/components/templates/TemplateProductEditorModal";
import { TemplatePreviewPalette } from "@/components/templates/TemplatePreviewPalette";
import { TemplateOrderCheckoutPanel } from "@/components/templates/TemplateOrderCheckoutPanel";
import { TemplateOrderCtaButton } from "@/components/templates/TemplateOrderCtaButton";
import { TemplatePreviewUserMenu } from "@/components/templates/TemplatePreviewUserMenu";
import type { BlockHighlight } from "@/components/landing-builder/BlockHighlightWrap";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";
import { getTemplateById, type LandingLocale } from "@/lib/landing-templates";
import { buildPreviewProduct } from "@/lib/template-preview";
import { translateBlocksToLocale } from "@/lib/translate-landing-blocks";
import { isDeviceVideoUploadLocked } from "@/lib/template-video-upload-access";

const LOCALE_LABELS: Record<LandingLocale, string> = {
  en: "English",
  bn: "Bangla",
};

/**
 * Live template preview that turns into the inline visual editor in place.
 *
 * Opened at `/templates/[id]/preview`, this activates the same contentEditable
 * text, click-to-edit image, and section tooling used in the landing-page
 * editor — no navigation to a separate page. Edits are held in local state
 * (ephemeral); Save persists by creating or updating a landing page in place —
 * the preview stays open (no redirect to the full admin editor).
 *
 * When the preview is embedded as an iframe thumbnail on the `/templates`
 * catalog, it renders as a plain, non-interactive preview (no editor chrome).
 */
export function TemplatePreviewEditor({
  templateId,
  templateName,
  initialBlocks,
  product,
  settings,
  theme,
  locale,
  catalogPrice = null,
  catalogCompareAtPrice = null,
  premiumCatalogPrice = null,
  premiumCatalogCompareAtPrice = null,
  catalogPlan = null,
  entitlementPlan = null,
  uploadScopedTenantId = null,
  videoUploadPremiumMessage = "Device থেকে ভিডিও upload করতে Premium plan লাগবে।",
  paymentSettings = DEFAULT_THEME_PAYMENT_SETTINGS,
}: {
  templateId: string;
  templateName: string;
  initialBlocks: LandingBlock[];
  product: LandingProduct;
  settings: LandingSettings;
  theme: LandingTheme;
  locale: LandingLocale;
  catalogPrice?: number | null;
  catalogCompareAtPrice?: number | null;
  premiumCatalogPrice?: number | null;
  premiumCatalogCompareAtPrice?: number | null;
  catalogPlan?: LandingTemplateProductPlan | null;
  /** Plan tier this tenant unlocked for this template (from purchase). */
  entitlementPlan?: LandingTemplateProductPlan | null;
  /** Active tenant for scoping uploads (super_admin impersonation or tenant admin). */
  uploadScopedTenantId?: string | null;
  videoUploadPremiumMessage?: string;
  paymentSettings?: ThemePaymentSettings;
}) {
  const router = useRouter();
  const [previewCallback, setPreviewCallback] = useState(`/templates/${templateId}/preview`);
  const [mounted, setMounted] = useState(false);
  const [topLevel, setTopLevel] = useState(false);
  const [editMode, setEditMode] = useState(true);
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "desktop">("desktop");
  const [saving, setSaving] = useState(false);
  const [imageEdit, setImageEdit] = useState<ImageEditRequest | null>(null);
  const [videoEdit, setVideoEdit] = useState<VideoEditRequest | null>(null);
  const [productEditorOpen, setProductEditorOpen] = useState(false);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [liveSettings, setLiveSettings] = useState<LandingSettings>(settings);
  const [liveProduct, setLiveProduct] = useState<LandingProduct>(product);
  const [savedLandingPageId, setSavedLandingPageId] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tab, setTab] = useState<"settings" | "blocks">("settings");
  const [pageTitle, setPageTitle] = useState(templateName);
  const [pageSlug, setPageSlug] = useState("");
  const [seo, setSeo] = useState<LandingSeo>({});
  const [liveTheme, setLiveTheme] = useState<LandingTheme>(theme);
  const [liveLocale, setLiveLocale] = useState<LandingLocale>(locale);
  const [translateModalOpen, setTranslateModalOpen] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [orderCheckoutOpen, setOrderCheckoutOpen] = useState(false);
  const [checkoutPlanOverride, setCheckoutPlanOverride] =
    useState<LandingTemplateProductPlan | null>(null);
  const [liveEntitlementPlan, setLiveEntitlementPlan] =
    useState<LandingTemplateProductPlan | null>(entitlementPlan);
  const initialThemeRef = useRef(theme);
  const [ann, setAnn] = useState<AnnouncementBarEditorState>(() =>
    announcementBarEditorStateFromParsed(null),
  );

  const { blocks, setBlocks, undo, redo, canUndo, canRedo, resetHistory } =
    useBlockHistory(initialBlocks);

  const targetLocale: LandingLocale = liveLocale === "en" ? "bn" : "en";

  const deviceVideoUploadLocked = useMemo(
    () => isDeviceVideoUploadLocked(catalogPlan, liveEntitlementPlan),
    [catalogPlan, liveEntitlementPlan],
  );

  useEffect(() => {
    setLiveEntitlementPlan(entitlementPlan);
  }, [entitlementPlan]);

  const syncEntitlementFromServer = useCallback(async () => {
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/purchase`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        owned?: boolean;
        productPlan?: LandingTemplateProductPlan | null;
      };
      if (data.owned && data.productPlan) {
        setLiveEntitlementPlan(data.productPlan);
      }
    } catch {
      /* ignore */
    }
  }, [templateId]);

  const handlePremiumVideoUpgrade = useCallback(async () => {
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/purchase`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          owned?: boolean;
          productPlan?: LandingTemplateProductPlan | null;
        };
        if (data.owned) {
          const upgradeRes = await fetch(
            `/api/templates/${encodeURIComponent(templateId)}/purchase`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ confirmed: true, productPlan: "premium" }),
            },
          );
          const upgradeData = (await upgradeRes.json()) as {
            error?: string;
            productPlan?: LandingTemplateProductPlan | null;
          };
          if (!upgradeRes.ok) {
            throw new Error(upgradeData.error || "Upgrade failed");
          }
          setLiveEntitlementPlan(upgradeData.productPlan ?? "premium");
          toast.success("Premium video upload unlocked");
          return;
        }
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upgrade failed");
      return;
    }
    setCheckoutPlanOverride("premium");
    setOrderCheckoutOpen(true);
  }, [templateId]);

  useEffect(() => {
    if (!mounted || !topLevel) return;
    void syncEntitlementFromServer();
  }, [mounted, topLevel, syncEntitlementFromServer]);

  // Detect whether we're the catalog iframe (embedded) or a real tab.
  useEffect(() => {
    try {
      setTopLevel(window.self === window.top);
    } catch {
      setTopLevel(false);
    }
    setMounted(true);
    setPreviewCallback(`${window.location.pathname}${window.location.search}`);
  }, []);

  const patchField = useCallback(
    (blockId: string, path: string, value: unknown) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? setByPath(b, path, value) : b)),
      );
    },
    [setBlocks],
  );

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
    setLiveSettings((prev) => setByPath(prev, path, value));
  }, []);

  const patchProduct = useCallback((path: string, value: unknown) => {
    setLiveProduct((prev) => {
      let next = setByPath(prev, path, value);
      if (path === "price" || path === "discountPrice") {
        next = syncDefaultVariantPrice(next);
      }
      return next;
    });
  }, []);

  const setTopBarHidden = useCallback((hidden: boolean) => {
    setAnn((a) => ({ ...a, hidden }));
  }, []);

  const patchAnnouncement = useCallback((path: string, value: unknown) => {
    setAnn((a) => ({ ...a, [path]: typeof value === "string" ? value : String(value ?? "") }));
  }, []);

  const syncUrlLocale = useCallback((nextLocale: LandingLocale) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("locale", nextLocale);
    window.history.replaceState(null, "", url.toString());
  }, []);

  const translate = useCallback(async () => {
    if (translating) return;
    setTranslating(true);
    try {
      const nextLocale = targetLocale;
      if (savedLandingPageId) {
        const res = await fetch(`/api/landing-pages/${savedLandingPageId}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ locale: nextLocale }),
        });
        const data = (await res.json()) as {
          blocks?: unknown;
          locale?: string;
          error?: string;
        };
        if (res.status === 401) {
          toast.error("এডিট করতে লগইন করুন");
          router.push("/admin/login");
          return;
        }
        if (!res.ok) throw new Error(data.error || "Translate failed");
        resetHistory(parseBlocks(data.blocks));
        setLiveLocale(data.locale === "bn" ? "bn" : "en");
      } else {
        const nextBlocks = translateBlocksToLocale(blocks, templateId, nextLocale);
        resetHistory(nextBlocks);
        setLiveLocale(nextLocale);
        if (liveProduct.id === `preview-${templateId}`) {
          const tpl = getTemplateById(templateId);
          if (tpl) setLiveProduct(buildPreviewProduct(tpl, nextLocale));
        }
      }
      syncUrlLocale(nextLocale);
      toast.success(`Switched to ${LOCALE_LABELS[nextLocale]}`);
      setTranslateModalOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Translate failed");
    } finally {
      setTranslating(false);
    }
  }, [
    translating,
    targetLocale,
    savedLandingPageId,
    blocks,
    templateId,
    liveProduct.id,
    resetHistory,
    syncUrlLocale,
    router,
  ]);

  const announcementBar = useMemo(
    () => announcementBarForPreview(ann),
    [ann],
  );

  const moveBlock = useCallback(
    (id: string, dir: -1 | 1) => {
      setBlocks((prev) => {
        const i = prev.findIndex((b) => b.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= prev.length) return prev;
        const next = [...prev];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      });
    },
    [setBlocks],
  );

  const moveBlockByIndex = useCallback(
    (index: number, dir: -1 | 1) => {
      setBlocks((prev) => {
        const j = index + dir;
        if (j < 0 || j >= prev.length) return prev;
        const next = [...prev];
        [next[index], next[j]] = [next[j], next[index]];
        return next;
      });
    },
    [setBlocks],
  );

  const addBlock = useCallback(
    (type: LandingBlockType) => {
      setBlocks((prev) => insertBlockIntoList(prev, type));
    },
    [setBlocks],
  );

  const patchBlock = useCallback(
    (id: string, patch: Partial<LandingBlock>) => {
      setBlocks((prev) =>
        prev.map((b) => (b.id === id ? ({ ...b, ...patch } as LandingBlock) : b)),
      );
    },
    [setBlocks],
  );

  const removeBlock = useCallback(
    (id: string) => {
      setBlocks((prev) => prev.filter((b) => b.id !== id));
    },
    [setBlocks],
  );

  const duplicateBlock = useCallback(
    (id: string) => {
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
    },
    [setBlocks],
  );

  const insertBlockAfter = useCallback(
    (id: string, type: LandingBlockType) => {
      setBlocks((prev) => insertBlockIntoList(prev, type, id));
    },
    [setBlocks],
  );

  const editController = useMemo<EditControllerValue>(
    () => ({
      patchField,
      getBlock,
      listBlocks,
      setFontScale,
      addArrayItem,
      removeArrayItem,
      selectedBlockId: selectedId,
      selectBlock: setSelectedId,
      openBlockSettings: (id) => {
        setSelectedId(id);
        setDrawerOpen(true);
        setTab("blocks");
      },
      moveBlock,
      removeBlock,
      duplicateBlock,
      insertBlockAfter,
      openImageEditor: setImageEdit,
      openVideoEditor: setVideoEdit,
      settings: liveSettings,
      patchSettings,
      product: liveProduct,
      patchProduct,
      openProductEditor: () => setProductEditorOpen(true),
      topBarHidden: ann.hidden,
      setTopBarHidden,
      patchAnnouncement,
    }),
    [
      patchField,
      getBlock,
      listBlocks,
      setFontScale,
      addArrayItem,
      removeArrayItem,
      selectedId,
      moveBlock,
      removeBlock,
      duplicateBlock,
      insertBlockAfter,
      liveSettings,
      patchSettings,
      liveProduct,
      patchProduct,
      ann.hidden,
      setTopBarHidden,
      patchAnnouncement,
    ],
  );

  const highlight = useMemo<BlockHighlight>(
    () => ({
      hoveredBlockId,
      selectedBlockId: selectedId,
      scrollSource: null,
      onHover: (id) => setHoveredBlockId(id),
      onSelect: (id) => setSelectedId((cur) => (cur === id ? null : id)),
    }),
    [hoveredBlockId, selectedId],
  );

  const save = useCallback(async () => {
    if (saving) return;
    if (!liveProduct.name.trim() || !liveProduct.nameEn.trim()) {
      toast.error("পণ্যের নাম (বাংলা ও English) দিন");
      setProductEditorOpen(true);
      return;
    }
    if (!liveProduct.price || liveProduct.price <= 0) {
      toast.error("পণ্যের মূল্য দিন");
      setProductEditorOpen(true);
      return;
    }
    setSaving(true);
    try {
      const productBody = {
        name: liveProduct.name.trim(),
        nameEn: liveProduct.nameEn.trim(),
        description: liveProduct.description ?? "",
        images: liveProduct.images.filter(Boolean),
        price: liveProduct.price,
        discountPrice: liveProduct.discountPrice,
        variants: liveProduct.variants.filter((v) => v.label.trim()),
        category: liveProduct.category || "general",
        isActive: true,
        displayOrder: liveProduct.displayOrder ?? 0,
        stock: 999,
        ...(uploadScopedTenantId ? { scopedTenantId: uploadScopedTenantId } : {}),
      };

      let productId = liveProduct.id.startsWith("preview-") ? null : liveProduct.id;

      if (!productId) {
        const productRes = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(productBody),
        });
        if (productRes.status === 401) {
          toast.error("এডিট সেভ করতে লগইন করুন");
          router.push("/admin/login");
          return;
        }
        const productData = (await productRes.json()) as { id?: string; error?: string };
        if (!productRes.ok) throw new Error(productData.error || "Could not create product");
        productId = productData.id ?? null;
        if (productId) {
          setLiveProduct((prev) => ({ ...prev, id: productId! }));
        }
      }

      if (!productId) throw new Error("Could not create product");

      const pagePayload = {
        title: pageTitle.trim() || templateName,
        slug:
          savedSlug ??
          (pageSlug.trim() || `${templateId}-${Math.random().toString(36).slice(2, 7)}`),
        productId,
        templateId,
        locale: liveLocale,
        theme: liveTheme,
        blocks,
        seo,
        announcementBar: serializeAnnouncementBar(ann),
        ...(uploadScopedTenantId ? { scopedTenantId: uploadScopedTenantId } : {}),
      };

      const res = savedLandingPageId
        ? await fetch(`/api/landing-pages/${savedLandingPageId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(pagePayload),
          })
        : await fetch("/api/landing-pages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(pagePayload),
          });
      const data = (await res.json()) as { id?: string; slug?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (!savedLandingPageId && data.id) {
        setSavedLandingPageId(data.id);
        setSavedSlug(data.slug ?? pagePayload.slug);
      } else if (data.slug) {
        setSavedSlug(data.slug);
      }

      if (uploadScopedTenantId) {
        await fetch("/api/tenants/active", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tenantId: uploadScopedTenantId }),
        }).catch(() => undefined);
      }

      toast.success(savedLandingPageId ? "সেভ হয়েছে" : "পেজ তৈরি ও সেভ হয়েছে");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [
    saving,
    templateId,
    templateName,
    pageTitle,
    pageSlug,
    liveLocale,
    liveTheme,
    seo,
    blocks,
    router,
    savedLandingPageId,
    savedSlug,
    uploadScopedTenantId,
    liveProduct,
    ann,
  ]);

  // Keyboard shortcuts (only in top-level edit mode).
  useEffect(() => {
    if (!topLevel || !editMode) return;
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement as HTMLElement | null;
      const typing =
        Boolean(active?.isContentEditable) ||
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
        if (productEditorOpen) setProductEditorOpen(false);
        else if (videoEdit) setVideoEdit(null);
        else if (imageEdit) setImageEdit(null);
        else if (drawerOpen) setDrawerOpen(false);
        else if (selectedId) setSelectedId(null);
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
  }, [
    topLevel,
    editMode,
    save,
    undo,
    redo,
    imageEdit,
    videoEdit,
    productEditorOpen,
    selectedId,
    drawerOpen,
  ]);

  const editorActive = mounted && topLevel && editMode;

  const previewCanvas = (
    <LandingPageView
      blocks={blocks}
      product={liveProduct}
      settings={liveSettings}
      landingPageId={`preview-${templateId}`}
      theme={liveTheme}
      announcementBar={announcementBar}
      templateId={templateId}
      locale={liveLocale}
      preview
      previewViewport={editorActive ? previewViewport : undefined}
      highlight={editorActive ? highlight : undefined}
    />
  );

  const canvasWithEditor = editorActive ? (
    <EditControllerProvider value={editController}>{previewCanvas}</EditControllerProvider>
  ) : (
    previewCanvas
  );

  // Catalog iframe thumbnail — plain non-interactive preview only.
  if (mounted && !topLevel) {
    return previewCanvas;
  }

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 text-sm text-neutral-500">
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-200 border-t-[#059669]" />
          Loading…
        </span>
      </div>
    );
  }

  const toolBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-600 transition-[color,background-color,transform] duration-200 ease-out hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 disabled:opacity-40";

  const toolBtnActive = "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100";

  const toolbarAction =
    "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.98]";

  const paletteLandingPageId = savedLandingPageId ?? `preview-${templateId}`;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <div className="fixed inset-x-0 top-0 z-[100] flex h-[52px] items-center gap-2 border-b border-neutral-200/80 bg-white/90 px-3 shadow-sm backdrop-blur-md">
        <Link href="/templates" className={toolBtn} title="টেমপ্লেটে ফিরুন" aria-label="Back to templates">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span className="min-w-0 truncate text-sm font-semibold tracking-tight text-neutral-900">
          {templateName}
        </span>

        {editMode ? (
          <>
            <div className="ml-2 flex items-center rounded-lg border border-neutral-200/80 bg-neutral-50/50 p-0.5">
              <button type="button" onClick={undo} disabled={!canUndo} className={toolBtn} title="Undo (Ctrl/Cmd+Z)" aria-label="Undo">
                <Undo2 className="h-4 w-4" />
              </button>
              <button type="button" onClick={redo} disabled={!canRedo} className={toolBtn} title="Redo (Ctrl/Cmd+Shift+Z)" aria-label="Redo">
                <Redo2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center rounded-lg border border-neutral-200/80 bg-neutral-50/50 p-0.5">
              <button
                type="button"
                onClick={() => setPreviewViewport("mobile")}
                className={`${toolBtn} ${previewViewport === "mobile" ? toolBtnActive : ""}`}
                title="Mobile"
                aria-label="Mobile viewport"
              >
                <Smartphone className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport("desktop")}
                className={`${toolBtn} ${previewViewport === "desktop" ? toolBtnActive : ""}`}
                title="Desktop"
                aria-label="Desktop viewport"
              >
                <Monitor className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setTopBarHidden(!ann.hidden)}
              className={`${toolbarAction} ${
                ann.hidden
                  ? "border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"
                  : "border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100"
              }`}
              title={ann.hidden ? "Show WhatsApp top bar" : "Hide WhatsApp top bar"}
            >
              <PanelTop className="h-3.5 w-3.5" />
              {ann.hidden ? "টপ বার (বন্ধ)" : "টপ বার"}
            </button>
            <button
              type="button"
              onClick={() => setProductEditorOpen(true)}
              className={`${toolbarAction} border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100`}
              title="পণ্য সেটআপ"
            >
              <Package className="h-3.5 w-3.5" />
              পণ্য
            </button>
          </>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          {editMode ? (
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              title={drawerOpen ? "Close settings panel" : "Settings & blocks (Ctrl/Cmd+B)"}
              aria-label={drawerOpen ? "Close settings panel" : "Open settings panel"}
              className={`${toolbarAction} px-2.5 ${
                drawerOpen
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50"
              }`}
            >
              <PanelRightOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Settings &amp; blocks</span>
            </button>
          ) : null}
          <TemplatePreviewUserMenu callbackUrl={previewCallback} />
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`${toolbarAction} border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50`}
            title="প্রিভিউ / এডিট টগল"
          >
            {editMode ? <Eye className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
            {editMode ? "প্রিভিউ" : "এডিট"}
          </button>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="so-btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "সেভ হচ্ছে…" : "সেভ করুন"}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col pt-[52px] lg:flex-row-reverse">
        {editMode && drawerOpen ? (
          <TemplatePreviewPalette
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            tab={tab}
            onTabChange={setTab}
            templateId={templateId}
            locale={liveLocale}
            onRequestTranslate={() => setTranslateModalOpen(true)}
            translating={translating}
            title={pageTitle}
            onTitleChange={setPageTitle}
            slug={savedSlug ?? pageSlug}
            onSlugChange={setPageSlug}
            product={liveProduct}
            onOpenProductEditor={() => setProductEditorOpen(true)}
            seo={seo}
            onSeoChange={setSeo}
            theme={liveTheme}
            onThemeChange={setLiveTheme}
            initialTheme={initialThemeRef.current}
            ann={ann}
            onAnnChange={setAnn}
            liveSettings={liveSettings}
            patchSettings={patchSettings}
            blocks={blocks}
            selectedBlockId={selectedId}
            hoveredBlockId={hoveredBlockId}
            onSelectBlock={setSelectedId}
            onHoverBlock={setHoveredBlockId}
            addBlock={addBlock}
            moveBlock={moveBlockByIndex}
            removeBlock={removeBlock}
            patchBlock={patchBlock}
            landingPageId={paletteLandingPageId}
            saving={saving}
            onSave={save}
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col bg-neutral-100/80">
          {previewViewport === "mobile" ? (
            <div className="mx-auto my-6 w-[390px] max-w-[calc(100%-2rem)] overflow-hidden rounded-[1.75rem] border border-neutral-300/80 bg-white shadow-xl ring-1 ring-neutral-200/50">
              {canvasWithEditor}
            </div>
          ) : (
            canvasWithEditor
          )}
        </div>
      </div>

      {editMode && imageEdit ? (
        <ImageEditorModal
          request={imageEdit}
          landingPageId={null}
          uploadScopedTenantId={uploadScopedTenantId ?? ""}
          canPurgeTenantImages={false}
          patchField={patchField}
          onClose={() => setImageEdit(null)}
        />
      ) : null}

      {editMode && videoEdit ? (
        <VideoEditorModal
          request={videoEdit}
          landingPageId={null}
          uploadScopedTenantId={uploadScopedTenantId ?? ""}
          canPurgeTenantImages={false}
          patchField={patchField}
          premiumUploadGate={{
            locked: deviceVideoUploadLocked,
            onUpgrade: () => {
              void handlePremiumVideoUpgrade();
            },
            message: videoUploadPremiumMessage,
          }}
          onClose={() => setVideoEdit(null)}
        />
      ) : null}

      {editMode && productEditorOpen ? (
        <TemplateProductEditorModal
          product={liveProduct}
          uploadScopedTenantId={uploadScopedTenantId}
          onChange={setLiveProduct}
          onClose={() => setProductEditorOpen(false)}
        />
      ) : null}

      {topLevel ? (
        <>
          <TemplateOrderCtaButton
            onClick={() => {
              setCheckoutPlanOverride(null);
              setOrderCheckoutOpen(true);
            }}
          />
          <TemplateOrderCheckoutPanel
            open={orderCheckoutOpen}
            onClose={() => {
              setOrderCheckoutOpen(false);
              setCheckoutPlanOverride(null);
            }}
            templateId={templateId}
            templateName={pageTitle || templateName}
            price={
              (checkoutPlanOverride ?? catalogPlan) === "premium"
                ? premiumCatalogPrice
                : catalogPrice
            }
            compareAtPrice={
              (checkoutPlanOverride ?? catalogPlan) === "premium"
                ? premiumCatalogCompareAtPrice
                : catalogCompareAtPrice
            }
            plan={(checkoutPlanOverride ?? catalogPlan) ?? null}
            paymentSettings={paymentSettings}
            onUnlocked={(productPlan) => {
              setLiveEntitlementPlan(productPlan);
            }}
          />
        </>
      ) : null}

      {editMode && translateModalOpen ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-neutral-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Switch language to ${LOCALE_LABELS[targetLocale]}`}
          onClick={() => {
            if (!translating) setTranslateModalOpen(false);
          }}
        >
          <div
            className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-neutral-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-neutral-900">
                Switch to {LOCALE_LABELS[targetLocale]}?
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Replace all template-provided copy with the {LOCALE_LABELS[targetLocale]} version?
                Custom blocks you added yourself will be kept.
              </p>
              <p className="mt-2 text-sm text-neutral-500">
                Any edits you made to the original {LOCALE_LABELS[liveLocale]} copy in
                template-seeded blocks will be overwritten.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3 bg-neutral-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setTranslateModalOpen(false)}
                disabled={translating}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-400 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void translate()}
                disabled={translating}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {translating
                  ? "Switching…"
                  : `Switch to ${LOCALE_LABELS[targetLocale]}`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
