import { trimGa4MeasurementIdInput, trimMetaCapiTokenInput } from "@/lib/tenant-tracking-settings";
import {
  parseLandingImageObjectFit,
  parseLandingImageObjectPosition,
  type LandingImageObjectFit,
  type LandingImageObjectPosition,
} from "./landing-image-display";

export type { LandingImageObjectFit, LandingImageObjectPosition } from "./landing-image-display";
export { landingImageObjectClassName } from "./landing-image-display";

/** Block types allowed in the builder (future plan gating hooks here). */
export const ALLOWED_TYPES = [
  "hero",
  "feature-grid",
  "package-grid",
  "section-nav",
  "image-text",
  "video",
  "bullet-list",
  "usecases",
  "testimonials",
  "faq",
  "cta",
  "checkout",
  "logo-strip",
  "metrics",
  "integrations",
  "comparison",
  "product-price",
] as const;

export type LandingBlockType = (typeof ALLOWED_TYPES)[number];

/** Text/readability tint over hero banner photos. */
export type HeroOverlayStrength = "strong" | "medium" | "light";

/** `overlay`: text on image (legacy). `stacked`: image band, then text panel. */
export type HeroLayoutMode = "overlay" | "stacked";

/** Stacked hero image band height — `lg` shows a taller frame (e.g. kids products). */
export type HeroBannerHeight = "md" | "lg";

/**
 * Stable, human-readable identifier attached to template-seeded blocks so
 * the translate endpoint can pair a page's block with its counterpart in
 * the other-locale blockset. Common values today: `"hero"`, `"features"`,
 * `"usecases"`, `"testimonials"`, `"faq"`, `"cta"`. Absent on
 * user-added blocks — those pass through translate untouched.
 */
export type LandingBlockSourceKey = string;

/**
 * In-page nav link. Jumps to a section by block id (`#lp-block-{id}`, the
 * editor-friendly picker default), by legacy source key (`#lp-{sourceKey}`),
 * or to the checkout anchor.
 */
export type SectionNavItem =
  | { label: string; targetBlockId: string }
  | { label: string; targetSourceKey: string }
  | { label: string; targetCheckout: true };

/**
 * Generic per-section layout metadata set from the visual editor's canvas.
 * Currently only `minHeight` (px) — set by dragging the section's bottom
 * edge to make it taller. Applied by the section wrapper as an outer
 * container so it works across templates without per-renderer changes.
 */
export type LandingBlockLayout = {
  /** Editor-set minimum section height in px (drag the bottom edge down). */
  minHeight?: number;
};

/**
 * Per-field visual overrides set from the inline editor, keyed by the same
 * dotted field path used by `EditableText` (e.g. `heading`, `items.2.body`).
 * Currently only a font-size scale multiplier. Applied at render time by
 * `EditableText`; unknown/empty entries are ignored.
 */
export type LandingBlockFieldStyle = {
  /** Font-size multiplier (1 = default). Clamped to a sane range on parse. */
  fontScale?: number;
};

export type ImageTextItem = {
  heading?: string;
  body: string;
  imageUrl?: string;
  imageTenantImageId?: string;
  imageObjectFit?: LandingImageObjectFit;
  imageObjectPosition?: LandingImageObjectPosition;
};

/** Single image-left/right + text layout (legacy template sections). */
export type ImageTextSplitBlock = Extract<LandingBlock, { type: "image-text"; body: string }>;

/** Horizontal grid of image + text columns. */
export type ImageTextGridBlock = Extract<LandingBlock, { type: "image-text"; items: ImageTextItem[] }>;

export type LandingBlockStyles = Record<string, LandingBlockFieldStyle>;

export type LandingBlockVariant =
  | {
      id: string;
      type: "hero";
      sourceKey?: LandingBlockSourceKey;
      eyebrow?: string;
      heading: string;
      sub?: string;
      bannerUrl?: string;
      /** Maslama-hosted asset id for Cloudinary cleanup when replacing/removing */
      bannerTenantImageId?: string;
      ctaLabel?: string;
      /** When omitted, treated as `medium` when rendering. */
      overlay?: HeroOverlayStrength;
      /** When omitted, treated as `overlay` for existing pages. */
      layout?: HeroLayoutMode;
      /** Stacked layout only — taller image band when `lg`. */
      bannerHeight?: HeroBannerHeight;
      videoEnabled?: boolean;
      videoUrl?: string;
      imageSectionEnabled?: boolean;
      imageSectionUrl?: string;
      imageSectionTenantImageId?: string;
      /** How the banner fills its frame (`cover` = fill and crop; `contain` = full image, may letterbox). */
      bannerObjectFit?: LandingImageObjectFit;
      bannerObjectPosition?: LandingImageObjectPosition;
      /** Same for the optional image strip above the hero when enabled. */
      imageSectionObjectFit?: LandingImageObjectFit;
      imageSectionObjectPosition?: LandingImageObjectPosition;
      /** Custom hero primary CTA background; omit to use template/theme defaults. */
      ctaButtonColor?: string;
      ctaButtonTextColor?: string;
      /** Custom secondary CTA label (e.g. Flash Deal hero “View bundles” link). */
      secondaryCtaLabel?: string;
      /** Optional caption below the hero masthead image (editorial templates). */
      bannerCaption?: string;
      /** Short label on the hero product image (e.g. live order pulse). */
      imageCaption?: string;
      /** When true, show linked catalog product price (and compare when set). */
      showProductPrice?: boolean;
      /**
       * Flash Deal promo hero — right-hand “offer summary” card copy.
       * Omitted fields fall back to template defaults by page locale.
       * Set `dealPanelHidden` to hide the card (static copy, not linked to product price).
       */
      fdfDealPanel?: {
        eyebrow?: string;
        title?: string;
        compareLine?: string;
        footer?: string;
      };
      /** When true, hide the hero offer/price card (fdfDealPanel UI). */
      dealPanelHidden?: boolean;
      /** When true, hide the hero product image column (banner + overlays). */
      bannerHidden?: boolean;
      /** Short trust badges under the hero copy (video-commerce templates). */
      trustChips?: string[];
      /** Mobile sticky bar primary button label (video-commerce templates). */
      stickyCtaLabel?: string;
      /** Mobile sticky bar subline (organic-commerce templates). */
      stickySubline?: string;
    }
  | {
      id: string;
      type: "feature-grid";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Hero benefit ribbon label (e.g. “Core promise”). */
      badgeLabel?: string;
      /** Optional stat tiles beside the hero benefit card. */
      highlights?: { value: string; label: string }[];
      items: { icon?: string; title: string; body: string }[];
    }
  | {
      id: string;
      type: "package-grid";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Shown under the heading on bundle rails (e.g. Flash Deal “scroll for more”). */
      subheading?: string;
      /** Shared CTA label on demo / pack cards (video-commerce templates). */
      ctaLabel?: string;
      /** Featured-card ribbon label (video-commerce templates). */
      badgeLabel?: string;
      items: {
        icon?: string;
        title: string;
        body: string;
        imageUrl?: string;
        imageTenantImageId?: string;
        imageObjectFit?: LandingImageObjectFit;
        imageObjectPosition?: LandingImageObjectPosition;
      }[];
    }
  | {
      id: string;
      type: "section-nav";
      sourceKey?: LandingBlockSourceKey;
      items: SectionNavItem[];
    }
  | {
      id: string;
      type: "image-text";
      sourceKey?: LandingBlockSourceKey;
      /** Section title above the horizontal columns. */
      heading?: string;
      items: ImageTextItem[];
    }
  | {
      id: string;
      type: "image-text";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      body: string;
      imageUrl?: string;
      imageTenantImageId?: string;
      imageObjectFit?: LandingImageObjectFit;
      imageObjectPosition?: LandingImageObjectPosition;
      side: "left" | "right";
      /** Optional caption under the section image (editorial templates). */
      imageCaption?: string;
      /** Optional numbered flow steps below a problem→solution section. */
      steps?: string[];
      /** Floating trust tags beside the section image (organic templates). */
      trustChips?: string[];
      /** Optional timeline cards (title + body per step). */
      timeline?: { title: string; body: string }[];
    }
  | {
      id: string;
      type: "video";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      body?: string;
      /**
       * Either a YouTube/Vimeo link (rendered as an embed) or a direct URL to
       * an uploaded video file (rendered in a native `<video>` player).
       */
      videoUrl?: string;
      /** Maslama-hosted asset id for Cloudinary cleanup when replacing/removing an uploaded file. */
      videoTenantImageId?: string;
    }
  | {
      id: string;
      type: "bullet-list";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      items: string[];
    }
  | {
      id: string;
      type: "usecases";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      items: { title: string; body: string }[];
    }
  | {
      id: string;
      type: "testimonials";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Small label beside section heading (e.g. Flash Deal social proof “Verified buyers”). */
      asideCaption?: string;
      /** Prompt above the WhatsApp escalation row. */
      subheading?: string;
      /** WhatsApp row button label. */
      ctaLabel?: string;
      items: {
        name: string;
        body: string;
        rating?: number;
        /** Review screenshot — when set, storefront hides quoted text for this item (caption/name optional). */
        imageUrl?: string;
        imageTenantImageId?: string;
      }[];
    }
  | {
      id: string;
      type: "faq";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      items: { q: string; a: string }[];
    }
  | {
      id: string;
      type: "cta";
      sourceKey?: LandingBlockSourceKey;
      heading: string;
      body?: string;
      ctaLabel: string;
      /** Optional secondary link label (e.g. “Back to order form”). */
      secondaryCtaLabel?: string;
      /** Footer assurance chips (e.g. COD · freshness · organic). */
      trustChips?: string[];
      /** When true, show linked catalog product price (and compare when set). */
      showProductPrice?: boolean;
      ctaButtonColor?: string;
      ctaButtonTextColor?: string;
    }
  | {
      id: string;
      type: "checkout";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      layout: "inline" | "drawer";
      /** Flash Deal checkout frame — ribbon above the form (default “Secure checkout”). */
      ribbonHeading?: string;
      /** Trust / reassurance chips above the checkout form. */
      trustChips?: string[];
      /** Small badge copy above the checkout heading (e.g. “Limited stock”). */
      subheading?: string;
      /** Footer note below the checkout form. */
      footerNote?: string;
      /** Primary submit button label. */
      ctaLabel?: string;
      /** Post-order step labels below the checkout form. */
      steps?: string[];
      /** Overrides catalog `product.images[0]` for checkout UI and cart line snapshot. */
      productImageUrl?: string;
      productImageTenantImageId?: string;
    }
  | {
      id: string;
      type: "logo-strip";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      items: {
        name: string;
        imageUrl?: string;
        imageTenantImageId?: string;
        href?: string;
      }[];
    }
  | {
      id: string;
      type: "metrics";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Badge or helper line under the section heading (e.g. “Live countdown”). */
      subheading?: string;
      /** Bottom CTA button label (video-commerce urgency sections). */
      ctaLabel?: string;
      /** Footer trust pills below the stat grid. */
      trustChips?: string[];
      items: { value: string; label: string; suffix?: string }[];
    }
  | {
      id: string;
      type: "integrations";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      categories?: string[];
      items: { name: string; imageUrl?: string; imageTenantImageId?: string; category?: string }[];
    }
  | {
      id: string;
      type: "comparison";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Intro line under heading (e.g. Flash Deal comparison subtitle). */
      subheading?: string;
      /** Table header for the feature column (default “Criteria”). */
      criteriaColumnLabel?: string;
      columns: { label: string; isUs?: boolean }[];
      rows: { feature: string; values: boolean[] }[];
    }
  | {
      id: string;
      type: "product-price";
      sourceKey?: LandingBlockSourceKey;
      heading?: string;
      /** Optional line under the price (e.g. “Limited time offer”). */
      caption?: string;
    };

/**
 * A block plus optional generic layout metadata. Kept as an intersection so
 * `Extract<LandingBlock, { type: "hero" }>` still narrows to the hero variant
 * (now carrying the optional `blockLayout`).
 */
export type LandingBlock = LandingBlockVariant & {
  blockLayout?: LandingBlockLayout;
  styles?: LandingBlockStyles;
  /** Decorative step/chapter label above a section (e.g. “Step 01”, “Chapter · 01”). */
  sectionLabel?: string;
  /** Secondary decorative line under the section label (e.g. “Proof”, “Common experience”). */
  sectionEyebrow?: string;
  /** Dotted field paths hidden in the visual editor (restorable); public pages omit them. */
  hiddenTextFields?: string[];
};

/**
 * Default typography/direction locale for theme-level concerns (font
 * selection, font-weight defaults, etc.). Template block copy is picked
 * separately via `LandingPage.locale`; this field only nudges
 * theme-level rendering hints.
 *
 * Historical note: this used to be a boolean `bengaliFirst`. Stored
 * theme JSON with `bengaliFirst: true` is still accepted and silently
 * folded into `defaultLocale: "bn"` by `parseTheme` for one release
 * cycle — see the compatibility shim there.
 */
export type LandingThemeLocale = "en" | "bn";

/**
 * Opt-in display-font style for templates. `"serif"` switches bespoke
 * renderers (e.g. food-spice-market) to a heritage-editorial serif stack
 * via the `--lp-font-display` CSS variable; `"sans"` (or unset) keeps
 * the existing sans-serif behavior. Unknown values are silently dropped
 * by `parseTheme` to keep older persisted rows valid.
 */
export type LandingThemeFontDisplay = "sans" | "serif";

export type LandingTheme = {
  primary?: string;
  accent?: string;
  bgStyle?: "light" | "dark";
  defaultLocale?: LandingThemeLocale;
  fontDisplay?: LandingThemeFontDisplay;
  /**
   * Curated brand palette within R1 / R2 / R3 template families.
   * See `landing-theme-variants.ts` — unknown ids are ignored at render time.
   */
  themeVariant?: string;
  /**
   * Curated commerce vertical skin (same layout, different palette).
   * See `landing-category-skins.ts`. When set for R1/R2/R3, it takes
   * precedence over `themeVariant` at render time.
   */
  commerceCategorySkin?: string;
  /**
   * Curated educational book skin (`educational-book-commerce` only).
   * See `educational-theme/`. Unknown ids are ignored at render time.
   */
  educationalSkin?: string;
};

export type LandingSeo = {
  title?: string;
  description?: string;
  ogImageUrl?: string;
};

export type LandingTracking = {
  gaId?: string;
  /** @deprecated Prefer `useCustomMetaPixel` + `customMetaPixelId`. Still read for migration. */
  fbPixelId?: string;
  /** When true, use `customMetaPixelId` when set; otherwise inherit tenant default. */
  useCustomMetaPixel?: boolean;
  customMetaPixelId?: string;
  /**
   * When false, server-side Conversions API is disabled for this landing (no tenant or page token used).
   * Omitted or true: resolve token from page custom or tenant when allowed.
   */
  metaConversionsApiEnabled?: boolean;
  /** When true, use the page-stored CAPI token when present; otherwise use the tenant token. */
  useCustomMetaConversionsApi?: boolean;
  /** True when a non-empty page-level token exists in the DB (never returned to the browser). */
  metaConversionsAccessTokenSet?: boolean;
};

export const DEFAULT_WHATSAPP_LABEL = "Order on WhatsApp";
export const DEFAULT_CALL_LABEL = "Call";

export type AnnouncementBar = {
  text: string;
  enabled?: boolean;
  /**
   * When true, suppress the entire top strip — both the custom
   * announcement text and the default WhatsApp/Call fallback. Persists
   * even when `text` is empty so the preference survives a round-trip.
   */
  hidden?: boolean;
  /** Label before the WhatsApp number in the default strip. */
  whatsappLabel?: string;
  /** Label before the phone number in the default strip. */
  callLabel?: string;
};

export type AnnouncementBarEditorState = {
  text: string;
  enabled: boolean;
  hidden: boolean;
  whatsappLabel: string;
  callLabel: string;
};

export function announcementBarEditorStateFromParsed(
  raw: AnnouncementBar | null,
): AnnouncementBarEditorState {
  return {
    text: raw?.text ?? "",
    enabled: raw?.enabled !== false,
    hidden: raw?.hidden === true,
    whatsappLabel: raw?.whatsappLabel?.trim() || DEFAULT_WHATSAPP_LABEL,
    callLabel: raw?.callLabel?.trim() || DEFAULT_CALL_LABEL,
  };
}

/** Persisted JSON for API saves — `null` when nothing custom is stored. */
export function serializeAnnouncementBar(
  ann: AnnouncementBarEditorState,
): AnnouncementBar | null {
  const whatsappLabel =
    ann.whatsappLabel.trim() !== DEFAULT_WHATSAPP_LABEL ? ann.whatsappLabel.trim() : undefined;
  const callLabel =
    ann.callLabel.trim() !== DEFAULT_CALL_LABEL ? ann.callLabel.trim() : undefined;
  const extras = { whatsappLabel, callLabel };
  const hasLabelOverrides = Boolean(whatsappLabel || callLabel);

  if (ann.hidden) {
    return {
      text: ann.text.trim(),
      enabled: ann.enabled,
      hidden: true,
      ...extras,
    };
  }
  if (ann.text.trim()) {
    return { text: ann.text.trim(), enabled: ann.enabled, ...extras };
  }
  if (hasLabelOverrides) {
    return { text: "", enabled: ann.enabled, ...extras };
  }
  return null;
}

/** Live preview always receives a full object so inline edits have a target. */
export function announcementBarForPreview(
  ann: AnnouncementBarEditorState,
): AnnouncementBar {
  return {
    text: ann.text.trim(),
    enabled: ann.enabled,
    hidden: ann.hidden,
    whatsappLabel: ann.whatsappLabel.trim() || DEFAULT_WHATSAPP_LABEL,
    callLabel: ann.callLabel.trim() || DEFAULT_CALL_LABEL,
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return v != null && typeof v === "object" && !Array.isArray(v);
}

/** Valid `#rgb` / `#rrggbb` as canonical `#rrggbb`, or `undefined` if missing / invalid. */
export function normalizeThemeHex(input: unknown): string | undefined {
  if (typeof input !== "string") return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed);
  if (!m) return undefined;
  let v = m[1]!;
  if (v.length === 3) v = v.split("").map((c) => c + c).join("");
  return `#${v.toLowerCase()}`;
}

/** Valid `#rgb` / `#rrggbb` for optional per-block CTA colors. */
function parseOptionalBlockHex(hex: unknown): string | undefined {
  return normalizeThemeHex(hex);
}

function randomId(): string {
  return `blk_${Math.random().toString(36).slice(2, 11)}`;
}

export function parseTheme(raw: unknown): LandingTheme {
  if (!isRecord(raw)) return {};
  // Compatibility shim: older persisted themes stored `bengaliFirst: true`
  // instead of `defaultLocale: "bn"`. Accept either; a new `defaultLocale`
  // wins over the legacy flag when both happen to be present. Remove
  // after one release cycle once stored rows are fully migrated.
  let defaultLocale: LandingThemeLocale | undefined;
  if (raw.defaultLocale === "en" || raw.defaultLocale === "bn") {
    defaultLocale = raw.defaultLocale;
  } else if (raw.bengaliFirst === true) {
    defaultLocale = "bn";
  } else if (raw.bengaliFirst === false) {
    defaultLocale = "en";
  }
  const fontDisplay: LandingThemeFontDisplay | undefined =
    raw.fontDisplay === "sans" || raw.fontDisplay === "serif" ? raw.fontDisplay : undefined;
  let themeVariant: string | undefined;
  if (typeof raw.themeVariant === "string") {
    const tv = raw.themeVariant.trim();
    if (/^[a-z0-9-]{2,48}$/.test(tv)) themeVariant = tv;
  }
  let commerceCategorySkin: string | undefined;
  if (typeof raw.commerceCategorySkin === "string") {
    const cs = raw.commerceCategorySkin.trim();
    if (/^[a-z0-9-]{2,48}$/.test(cs)) commerceCategorySkin = cs;
  }
  let educationalSkin: string | undefined;
  if (typeof raw.educationalSkin === "string") {
    const es = raw.educationalSkin.trim();
    if (/^[a-z0-9-]{2,48}$/.test(es)) educationalSkin = es;
  }
  return {
    primary: normalizeThemeHex(raw.primary),
    accent: normalizeThemeHex(raw.accent),
    bgStyle: raw.bgStyle === "light" || raw.bgStyle === "dark" ? raw.bgStyle : undefined,
    defaultLocale,
    fontDisplay,
    themeVariant,
    commerceCategorySkin,
    educationalSkin,
  };
}

export function parseSeo(raw: unknown): LandingSeo {
  if (!isRecord(raw)) return {};
  return {
    title: typeof raw.title === "string" ? raw.title : undefined,
    description: typeof raw.description === "string" ? raw.description : undefined,
    ogImageUrl: typeof raw.ogImageUrl === "string" ? raw.ogImageUrl : undefined,
  };
}

export function parseTracking(raw: unknown): LandingTracking {
  if (!isRecord(raw)) return {};
  const gaId = trimGa4MeasurementIdInput(raw.gaId);
  const fbPixelId = typeof raw.fbPixelId === "string" ? raw.fbPixelId : undefined;
  const customMetaPixelId =
    typeof raw.customMetaPixelId === "string" ? raw.customMetaPixelId : undefined;
  let useCustomMetaPixel: boolean | undefined;
  if (raw.useCustomMetaPixel === true) useCustomMetaPixel = true;
  else if (raw.useCustomMetaPixel === false) useCustomMetaPixel = false;
  else if (fbPixelId && fbPixelId.trim()) {
    useCustomMetaPixel = true;
  }

  const pageCapiToken = trimMetaCapiTokenInput(raw.metaConversionsAccessToken);
  let useCustomMetaConversionsApi: boolean | undefined;
  if (raw.useCustomMetaConversionsApi === true) useCustomMetaConversionsApi = true;
  else if (raw.useCustomMetaConversionsApi === false) useCustomMetaConversionsApi = false;

  let metaConversionsApiEnabled: boolean | undefined;
  if (raw.metaConversionsApiEnabled === false) metaConversionsApiEnabled = false;
  else if (raw.metaConversionsApiEnabled === true) metaConversionsApiEnabled = true;

  return {
    gaId,
    fbPixelId,
    useCustomMetaPixel,
    customMetaPixelId,
    useCustomMetaConversionsApi,
    metaConversionsApiEnabled,
    ...(pageCapiToken ? { metaConversionsAccessTokenSet: true } : {}),
  };
}

/** Shapes `tracking` JSON for API persistence (drops page pixel ids when not using custom). */
export function serializeLandingTrackingForPersist(t: LandingTracking): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (t.gaId?.trim()) out.gaId = t.gaId.trim();
  if (t.useCustomMetaPixel === true) {
    out.useCustomMetaPixel = true;
    const id = (t.customMetaPixelId ?? t.fbPixelId)?.trim();
    if (id) out.customMetaPixelId = id;
  } else {
    out.useCustomMetaPixel = false;
  }
  out.metaConversionsApiEnabled = t.metaConversionsApiEnabled === false ? false : true;
  if (t.useCustomMetaConversionsApi === true) {
    out.useCustomMetaConversionsApi = true;
  } else {
    out.useCustomMetaConversionsApi = false;
  }
  return out;
}

/** Strips page CAPI secrets before JSON to the browser. Sets `metaConversionsAccessTokenSet` when a token exists. */
export function sanitizeLandingTrackingJsonForClient(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  const out: Record<string, unknown> = { ...raw };
  const hadToken = Boolean(trimMetaCapiTokenInput(out.metaConversionsAccessToken));
  delete out.metaConversionsAccessToken;
  if (hadToken) out.metaConversionsAccessTokenSet = true;
  else delete out.metaConversionsAccessTokenSet;
  return out;
}

/**
 * Merges client `tracking` patch into existing DB JSON and applies CAPI token updates.
 * Never trust `patch.metaConversionsAccessToken` from the client JSON body; use `opts` only.
 */
export function mergeLandingPageTrackingForSave(
  existing: unknown,
  patch: Record<string, unknown>,
  opts: { newToken?: string; clearToken?: boolean },
): Record<string, unknown> {
  const base: Record<string, unknown> = isRecord(existing) ? { ...existing } : {};
  for (const [k, v] of Object.entries(patch)) {
    if (k === "metaConversionsAccessToken") continue;
    base[k] = v;
  }
  if (opts.clearToken) {
    delete base.metaConversionsAccessToken;
  } else if (opts.newToken) {
    base.metaConversionsAccessToken = opts.newToken;
    base.useCustomMetaConversionsApi = true;
  } else {
    const useCustom = base.useCustomMetaConversionsApi === true;
    if (!useCustom) {
      delete base.metaConversionsAccessToken;
    }
  }
  return base;
}

export function parseAnnouncementBar(raw: unknown): AnnouncementBar | null {
  if (raw == null) return null;
  if (!isRecord(raw)) return null;
  const text = typeof raw.text === "string" ? raw.text : "";
  const enabled = raw.enabled !== false;
  const hidden = raw.hidden === true;
  const whatsappLabel = parseOptionalTrimmedString(raw.whatsappLabel);
  const callLabel = parseOptionalTrimmedString(raw.callLabel);
  // Keep the record if the user explicitly chose to hide the top strip,
  // customized labels, or entered custom text; otherwise an empty-text
  // record collapses to null so the default fallback continues to render.
  if (!text.trim() && !hidden && !whatsappLabel && !callLabel) return null;
  return { text, enabled, hidden, whatsappLabel, callLabel };
}

/** Read an optional non-empty `sourceKey` string off a raw block JSON. */
function parseSourceKey(b: Record<string, unknown>): string | undefined {
  const raw = b.sourceKey;
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseOptionalAssetId(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  return t.length > 0 ? t : undefined;
}

function parseOptionalTrimmedString(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const t = raw.trim();
  return t.length > 0 ? t : undefined;
}

function parseStringArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const t = item.trim();
    if (t) out.push(t);
  }
  return out.length > 0 ? out : undefined;
}

function parseHighlightTiles(raw: unknown): { value: string; label: string }[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: { value: string; label: string }[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const value = typeof item.value === "string" ? item.value.trim() : "";
    const label = typeof item.label === "string" ? item.label.trim() : "";
    if (!value && !label) continue;
    out.push({ value, label });
  }
  return out.length > 0 ? out : undefined;
}

function parseTimelineSteps(raw: unknown): { title: string; body: string }[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: { title: string; body: string }[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const body = typeof item.body === "string" ? item.body : "";
    if (!title && !body.trim()) continue;
    out.push({ title, body });
  }
  return out.length > 0 ? out : undefined;
}

/** Flash Deal hero deal-sidebar JSON from persisted blocks. */
function parseFdfDealPanel(raw: unknown):
  | {
      eyebrow?: string;
      title?: string;
      compareLine?: string;
      footer?: string;
    }
  | undefined {
  if (!isRecord(raw)) return undefined;
  const eyebrow = parseOptionalTrimmedString(raw.eyebrow);
  const title = parseOptionalTrimmedString(raw.title);
  const compareLine = parseOptionalTrimmedString(raw.compareLine);
  const footer = parseOptionalTrimmedString(raw.footer);
  if (!eyebrow && !title && !compareLine && !footer) return undefined;
  return {
    ...(eyebrow ? { eyebrow } : {}),
    ...(title ? { title } : {}),
    ...(compareLine ? { compareLine } : {}),
    ...(footer ? { footer } : {}),
  };
}

function validateHero(b: Record<string, unknown>, id: string): LandingBlock | null {
  const heading = typeof b.heading === "string" ? b.heading.trim() : "";
  if (!heading) return null;
  const overlayRaw = b.overlay;
  const overlay: HeroOverlayStrength | undefined =
    overlayRaw === "strong" || overlayRaw === "medium" || overlayRaw === "light"
      ? overlayRaw
      : undefined;
  const layoutRaw = b.layout;
  const layout: HeroLayoutMode | undefined =
    layoutRaw === "overlay" || layoutRaw === "stacked" ? layoutRaw : undefined;
  const bannerHeightRaw = b.bannerHeight;
  const bannerHeight: HeroBannerHeight | undefined =
    bannerHeightRaw === "md" || bannerHeightRaw === "lg" ? bannerHeightRaw : undefined;
  const videoEnabled = b.videoEnabled === true;
  const videoUrlRaw = typeof b.videoUrl === "string" ? b.videoUrl.trim() : "";
  const videoUrl = videoUrlRaw.length > 0 ? videoUrlRaw : undefined;
  const imageSectionEnabled = b.imageSectionEnabled === true;
  const imageSectionUrlRaw =
    typeof b.imageSectionUrl === "string" ? b.imageSectionUrl.trim() : "";
  const imageSectionUrl =
    imageSectionUrlRaw.length > 0 ? imageSectionUrlRaw : undefined;
  const sourceKey = parseSourceKey(b);
  const ctaButtonColor = parseOptionalBlockHex(b.ctaButtonColor);
  const ctaButtonTextColor = parseOptionalBlockHex(b.ctaButtonTextColor);
  const bannerTenantImageId = parseOptionalAssetId(b.bannerTenantImageId);
  const imageSectionTenantImageId = parseOptionalAssetId(b.imageSectionTenantImageId);
  const bannerObjectFit = parseLandingImageObjectFit(b.bannerObjectFit);
  const bannerObjectPosition = parseLandingImageObjectPosition(b.bannerObjectPosition);
  const imageSectionObjectFit = parseLandingImageObjectFit(b.imageSectionObjectFit);
  const imageSectionObjectPosition = parseLandingImageObjectPosition(b.imageSectionObjectPosition);
  const secondaryCtaLabel = parseOptionalTrimmedString(b.secondaryCtaLabel);
  const bannerCaption = parseOptionalTrimmedString(b.bannerCaption);
  const imageCaption = parseOptionalTrimmedString(b.imageCaption);
  const showProductPrice = b.showProductPrice === true;
  const fdfDealPanel = parseFdfDealPanel(b.fdfDealPanel);
  const dealPanelHidden = b.dealPanelHidden === true;
  const bannerHidden = b.bannerHidden === true;
  const trustChips = parseStringArray(b.trustChips);
  const stickyCtaLabel = parseOptionalTrimmedString(b.stickyCtaLabel);
  const stickySubline = parseOptionalTrimmedString(b.stickySubline);
  return {
    id,
    type: "hero",
    ...(sourceKey ? { sourceKey } : {}),
    eyebrow: typeof b.eyebrow === "string" ? b.eyebrow : undefined,
    heading,
    sub: typeof b.sub === "string" ? b.sub : undefined,
    bannerUrl: typeof b.bannerUrl === "string" ? b.bannerUrl : undefined,
    ...(bannerTenantImageId ? { bannerTenantImageId } : {}),
    ctaLabel: typeof b.ctaLabel === "string" ? b.ctaLabel : undefined,
    ...(ctaButtonColor ? { ctaButtonColor } : {}),
    ...(ctaButtonTextColor ? { ctaButtonTextColor } : {}),
    overlay,
    layout,
    ...(bannerHeight ? { bannerHeight } : {}),
    ...(videoEnabled ? { videoEnabled: true as const } : {}),
    ...(videoUrl ? { videoUrl } : {}),
    ...(imageSectionEnabled ? { imageSectionEnabled: true as const } : {}),
    ...(imageSectionUrl ? { imageSectionUrl } : {}),
    ...(imageSectionTenantImageId ? { imageSectionTenantImageId } : {}),
    ...(bannerObjectFit ? { bannerObjectFit } : {}),
    ...(bannerObjectPosition ? { bannerObjectPosition } : {}),
    ...(imageSectionObjectFit ? { imageSectionObjectFit } : {}),
    ...(imageSectionObjectPosition ? { imageSectionObjectPosition } : {}),
    ...(secondaryCtaLabel ? { secondaryCtaLabel } : {}),
    ...(bannerCaption ? { bannerCaption } : {}),
    ...(imageCaption ? { imageCaption } : {}),
    ...(showProductPrice ? { showProductPrice: true as const } : {}),
    ...(fdfDealPanel ? { fdfDealPanel } : {}),
    ...(dealPanelHidden ? { dealPanelHidden: true as const } : {}),
    ...(bannerHidden ? { bannerHidden: true as const } : {}),
    ...(trustChips ? { trustChips } : {}),
    ...(stickyCtaLabel ? { stickyCtaLabel } : {}),
    ...(stickySubline ? { stickySubline } : {}),
  };
}

function validateFeatureGrid(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: { icon?: string; title: string; body: string }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const title = typeof it.title === "string" ? it.title.trim() : "";
    const body = typeof it.body === "string" ? it.body : "";
    if (!title) continue;
    items.push({
      icon: typeof it.icon === "string" ? it.icon : undefined,
      title,
      body,
    });
  }
  const sourceKey = parseSourceKey(b);
  const badgeLabel = parseOptionalTrimmedString(b.badgeLabel);
  const highlights = parseHighlightTiles(b.highlights);
  return {
    id,
    type: "feature-grid",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(badgeLabel ? { badgeLabel } : {}),
    ...(highlights ? { highlights } : {}),
    items,
  };
}

function validatePackageGrid(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: {
    icon?: string;
    title: string;
    body: string;
    imageUrl?: string;
    imageTenantImageId?: string;
    imageObjectFit?: LandingImageObjectFit;
    imageObjectPosition?: LandingImageObjectPosition;
  }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const title = typeof it.title === "string" ? it.title.trim() : "";
    const body = typeof it.body === "string" ? it.body : "";
    if (!title) continue;
    const imageTenantImageId = parseOptionalAssetId(it.imageTenantImageId);
    const imageObjectFit = parseLandingImageObjectFit(it.imageObjectFit);
    const imageObjectPosition = parseLandingImageObjectPosition(it.imageObjectPosition);
    items.push({
      icon: typeof it.icon === "string" ? it.icon : undefined,
      title,
      body,
      imageUrl: typeof it.imageUrl === "string" ? it.imageUrl : undefined,
      ...(imageTenantImageId ? { imageTenantImageId } : {}),
      ...(imageObjectFit ? { imageObjectFit } : {}),
      ...(imageObjectPosition ? { imageObjectPosition } : {}),
    });
  }
  const sourceKey = parseSourceKey(b);
  const subheading = parseOptionalTrimmedString(b.subheading);
  const ctaLabel = parseOptionalTrimmedString(b.ctaLabel);
  const badgeLabel = parseOptionalTrimmedString(b.badgeLabel);
  return {
    id,
    type: "package-grid",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(subheading ? { subheading } : {}),
    ...(ctaLabel ? { ctaLabel } : {}),
    ...(badgeLabel ? { badgeLabel } : {}),
    items,
  };
}

function validateSectionNav(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: SectionNavItem[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const label = typeof it.label === "string" ? it.label.trim() : "";
    if (!label) continue;
    if (it.targetCheckout === true) {
      items.push({ label, targetCheckout: true });
      continue;
    }
    const targetBlockId =
      typeof it.targetBlockId === "string" ? it.targetBlockId.trim() : "";
    if (targetBlockId) {
      items.push({ label, targetBlockId });
      continue;
    }
    const targetSourceKey =
      typeof it.targetSourceKey === "string" ? it.targetSourceKey.trim() : "";
    if (!targetSourceKey) continue;
    items.push({ label, targetSourceKey });
  }
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "section-nav",
    ...(sourceKey ? { sourceKey } : {}),
    items,
  };
}

function parseImageTextItem(raw: unknown): ImageTextItem | null {
  if (!isRecord(raw)) return null;
  const body = typeof raw.body === "string" ? raw.body : "";
  const heading = typeof raw.heading === "string" ? raw.heading : undefined;
  const imageTenantImageId = parseOptionalAssetId(raw.imageTenantImageId);
  const imageObjectFit = parseLandingImageObjectFit(raw.imageObjectFit);
  const imageObjectPosition = parseLandingImageObjectPosition(raw.imageObjectPosition);
  return {
    ...(heading !== undefined ? { heading } : {}),
    body,
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : undefined,
    ...(imageTenantImageId ? { imageTenantImageId } : {}),
    ...(imageObjectFit ? { imageObjectFit } : {}),
    ...(imageObjectPosition ? { imageObjectPosition } : {}),
  };
}

function validateImageText(b: Record<string, unknown>, id: string): LandingBlock | null {
  const sourceKey = parseSourceKey(b);
  const sectionHeading = typeof b.heading === "string" ? b.heading : undefined;
  const itemsRaw = b.items;
  if (Array.isArray(itemsRaw) && itemsRaw.length > 0) {
    const items = itemsRaw
      .map(parseImageTextItem)
      .filter((item): item is ImageTextItem => item !== null);
    if (items.length > 0) {
      return {
        id,
        type: "image-text",
        ...(sourceKey ? { sourceKey } : {}),
        ...(sectionHeading !== undefined ? { heading: sectionHeading } : {}),
        items,
      };
    }
  }

  const body = typeof b.body === "string" ? b.body : "";
  const side = b.side === "right" ? "right" : "left";
  const imageTenantImageId = parseOptionalAssetId(b.imageTenantImageId);
  const imageObjectFit = parseLandingImageObjectFit(b.imageObjectFit);
  const imageObjectPosition = parseLandingImageObjectPosition(b.imageObjectPosition);
  const imageCaption = parseOptionalTrimmedString(b.imageCaption);
  const steps = parseStringArray(b.steps);
  const trustChips = parseStringArray(b.trustChips);
  const timeline = parseTimelineSteps(b.timeline);
  return {
    id,
    type: "image-text",
    ...(sourceKey ? { sourceKey } : {}),
    ...(sectionHeading !== undefined ? { heading: sectionHeading } : {}),
    body,
    imageUrl: typeof b.imageUrl === "string" ? b.imageUrl : undefined,
    ...(imageTenantImageId ? { imageTenantImageId } : {}),
    ...(imageObjectFit ? { imageObjectFit } : {}),
    ...(imageObjectPosition ? { imageObjectPosition } : {}),
    ...(imageCaption ? { imageCaption } : {}),
    ...(steps ? { steps } : {}),
    ...(trustChips ? { trustChips } : {}),
    ...(timeline ? { timeline } : {}),
    side,
  };
}

function validateVideo(b: Record<string, unknown>, id: string): LandingBlock | null {
  const sourceKey = parseSourceKey(b);
  const heading = typeof b.heading === "string" ? b.heading : undefined;
  const body = typeof b.body === "string" ? b.body : undefined;
  const videoUrl = parseOptionalTrimmedString(b.videoUrl);
  const videoTenantImageId = parseOptionalAssetId(b.videoTenantImageId);
  return {
    id,
    type: "video",
    ...(sourceKey ? { sourceKey } : {}),
    ...(heading !== undefined ? { heading } : {}),
    ...(body !== undefined ? { body } : {}),
    ...(videoUrl ? { videoUrl } : {}),
    ...(videoTenantImageId ? { videoTenantImageId } : {}),
  };
}

function validateBulletList(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items = itemsRaw.filter((x): x is string => typeof x === "string");
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "bullet-list",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    items,
  };
}

function validateUsecases(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: { title: string; body: string }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const title = typeof it.title === "string" ? it.title.trim() : "";
    if (!title) continue;
    items.push({ title, body: typeof it.body === "string" ? it.body : "" });
  }
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "usecases",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    items,
  };
}

function validateTestimonials(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: {
    name: string;
    body: string;
    rating?: number;
    imageUrl?: string;
    imageTenantImageId?: string;
  }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const imageUrlRaw = typeof it.imageUrl === "string" ? it.imageUrl.trim() : "";
    const imageTenantImageId =
      typeof it.imageTenantImageId === "string" && it.imageTenantImageId.trim()
        ? it.imageTenantImageId.trim()
        : undefined;
    const name = typeof it.name === "string" ? it.name.trim() : "";
    const body = typeof it.body === "string" ? it.body : "";
    const rating = typeof it.rating === "number" ? Math.min(5, Math.max(0, it.rating)) : undefined;

    if (imageUrlRaw) {
      items.push({
        name,
        body,
        ...(rating !== undefined ? { rating } : {}),
        imageUrl: imageUrlRaw,
        ...(imageTenantImageId ? { imageTenantImageId } : {}),
      });
      continue;
    }
    if (!name.trim() && !body.trim()) continue;
    items.push({
      name: name.trim(),
      body,
      ...(rating !== undefined ? { rating } : {}),
    });
  }
  const sourceKey = parseSourceKey(b);
  const asideCaption = parseOptionalTrimmedString(b.asideCaption);
  const subheading = parseOptionalTrimmedString(b.subheading);
  const ctaLabel = parseOptionalTrimmedString(b.ctaLabel);
  return {
    id,
    type: "testimonials",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(asideCaption ? { asideCaption } : {}),
    ...(subheading ? { subheading } : {}),
    ...(ctaLabel ? { ctaLabel } : {}),
    items,
  };
}

function validateFaq(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: { q: string; a: string }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const q = typeof it.q === "string" ? it.q.trim() : "";
    if (!q) continue;
    items.push({ q, a: typeof it.a === "string" ? it.a : "" });
  }
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "faq",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    items,
  };
}

function validateCta(b: Record<string, unknown>, id: string): LandingBlock | null {
  const heading = typeof b.heading === "string" ? b.heading.trim() : "";
  const ctaLabel = typeof b.ctaLabel === "string" ? b.ctaLabel.trim() : "";
  if (!heading || !ctaLabel) return null;
  const sourceKey = parseSourceKey(b);
  const ctaButtonColor = parseOptionalBlockHex(b.ctaButtonColor);
  const ctaButtonTextColor = parseOptionalBlockHex(b.ctaButtonTextColor);
  const secondaryCtaLabel = parseOptionalTrimmedString(b.secondaryCtaLabel);
  const trustChips = parseStringArray(b.trustChips);
  const showProductPrice = b.showProductPrice === true;
  return {
    id,
    type: "cta",
    ...(sourceKey ? { sourceKey } : {}),
    heading,
    body: typeof b.body === "string" ? b.body : undefined,
    ctaLabel,
    ...(secondaryCtaLabel ? { secondaryCtaLabel } : {}),
    ...(trustChips ? { trustChips } : {}),
    ...(showProductPrice ? { showProductPrice: true as const } : {}),
    ...(ctaButtonColor ? { ctaButtonColor } : {}),
    ...(ctaButtonTextColor ? { ctaButtonTextColor } : {}),
  };
}

function validateCheckout(b: Record<string, unknown>, id: string): LandingBlock | null {
  const layout = b.layout === "drawer" ? "drawer" : "inline";
  const sourceKey = parseSourceKey(b);
  const productImageUrlRaw = typeof b.productImageUrl === "string" ? b.productImageUrl.trim() : "";
  const productImageTenantImageIdRaw =
    typeof b.productImageTenantImageId === "string" ? b.productImageTenantImageId.trim() : "";
  const ribbonHeading = parseOptionalTrimmedString(b.ribbonHeading);
  const trustChips = parseStringArray(b.trustChips);
  const subheading = parseOptionalTrimmedString(b.subheading);
  const footerNote = parseOptionalTrimmedString(b.footerNote);
  const ctaLabel = parseOptionalTrimmedString(b.ctaLabel);
  const steps = parseStringArray(b.steps);
  return {
    id,
    type: "checkout",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    layout,
    ...(ribbonHeading ? { ribbonHeading } : {}),
    ...(trustChips ? { trustChips } : {}),
    ...(subheading ? { subheading } : {}),
    ...(footerNote ? { footerNote } : {}),
    ...(ctaLabel ? { ctaLabel } : {}),
    ...(steps ? { steps } : {}),
    ...(productImageUrlRaw ? { productImageUrl: productImageUrlRaw } : {}),
    ...(productImageTenantImageIdRaw ? { productImageTenantImageId: productImageTenantImageIdRaw } : {}),
  };
}

function validateLogoStrip(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: {
    name: string;
    imageUrl?: string;
    imageTenantImageId?: string;
    href?: string;
  }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const name = typeof it.name === "string" ? it.name.trim() : "";
    if (!name) continue;
    const imageUrlRaw = typeof it.imageUrl === "string" ? it.imageUrl.trim() : "";
    const imageTenantImageId =
      typeof it.imageTenantImageId === "string" && it.imageTenantImageId.trim()
        ? it.imageTenantImageId.trim()
        : undefined;
    const hrefRaw = typeof it.href === "string" ? it.href.trim() : "";
    items.push({
      name,
      ...(imageUrlRaw ? { imageUrl: imageUrlRaw } : {}),
      ...(imageTenantImageId ? { imageTenantImageId } : {}),
      ...(hrefRaw ? { href: hrefRaw } : {}),
    });
  }
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "logo-strip",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    items,
  };
}

function validateMetrics(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: { value: string; label: string; suffix?: string }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const value = typeof it.value === "string" ? it.value.trim() : "";
    const label = typeof it.label === "string" ? it.label.trim() : "";
    if (!value || !label) continue;
    const suffixRaw = typeof it.suffix === "string" ? it.suffix.trim() : "";
    items.push({
      value,
      label,
      ...(suffixRaw ? { suffix: suffixRaw } : {}),
    });
  }
  const sourceKey = parseSourceKey(b);
  const subheading = parseOptionalTrimmedString(b.subheading);
  const ctaLabel = parseOptionalTrimmedString(b.ctaLabel);
  const trustChips = parseStringArray(b.trustChips);
  return {
    id,
    type: "metrics",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(subheading ? { subheading } : {}),
    ...(ctaLabel ? { ctaLabel } : {}),
    ...(trustChips ? { trustChips } : {}),
    items,
  };
}

function validateIntegrations(b: Record<string, unknown>, id: string): LandingBlock | null {
  const itemsRaw = b.items;
  if (!Array.isArray(itemsRaw)) return null;
  const items: { name: string; imageUrl?: string; imageTenantImageId?: string; category?: string }[] = [];
  for (const it of itemsRaw) {
    if (!isRecord(it)) continue;
    const name = typeof it.name === "string" ? it.name.trim() : "";
    if (!name) continue;
    const imageUrlRaw = typeof it.imageUrl === "string" ? it.imageUrl.trim() : "";
    const imageIdRaw =
      typeof it.imageTenantImageId === "string" ? it.imageTenantImageId.trim() : "";
    const categoryRaw = typeof it.category === "string" ? it.category.trim() : "";
    items.push({
      name,
      ...(imageUrlRaw ? { imageUrl: imageUrlRaw } : {}),
      ...(imageIdRaw ? { imageTenantImageId: imageIdRaw } : {}),
      ...(categoryRaw ? { category: categoryRaw } : {}),
    });
  }
  const categoriesRaw = b.categories;
  const categories = Array.isArray(categoriesRaw)
    ? categoriesRaw
        .filter((x): x is string => typeof x === "string")
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    : undefined;
  const sourceKey = parseSourceKey(b);
  return {
    id,
    type: "integrations",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(categories && categories.length > 0 ? { categories } : {}),
    items,
  };
}

function validateComparison(b: Record<string, unknown>, id: string): LandingBlock | null {
  const columnsRaw = b.columns;
  const rowsRaw = b.rows;
  if (!Array.isArray(columnsRaw) || !Array.isArray(rowsRaw)) return null;
  const columns: { label: string; isUs?: boolean }[] = [];
  for (const col of columnsRaw) {
    if (!isRecord(col)) continue;
    const label = typeof col.label === "string" ? col.label.trim() : "";
    if (!label) continue;
    columns.push({
      label,
      ...(col.isUs === true ? { isUs: true as const } : {}),
    });
  }
  const columnCount = columns.length;
  const rows: { feature: string; values: boolean[] }[] = [];
  for (const r of rowsRaw) {
    if (!isRecord(r)) continue;
    const feature = typeof r.feature === "string" ? r.feature.trim() : "";
    if (!feature) continue;
    const valuesRaw = Array.isArray(r.values) ? r.values : [];
    const values: boolean[] = [];
    for (let i = 0; i < columnCount; i++) {
      values.push(valuesRaw[i] === true);
    }
    rows.push({ feature, values });
  }
  const sourceKey = parseSourceKey(b);
  const subheading = parseOptionalTrimmedString(b.subheading);
  const criteriaColumnLabel = parseOptionalTrimmedString(b.criteriaColumnLabel);
  return {
    id,
    type: "comparison",
    ...(sourceKey ? { sourceKey } : {}),
    heading: typeof b.heading === "string" ? b.heading : undefined,
    ...(subheading ? { subheading } : {}),
    ...(criteriaColumnLabel ? { criteriaColumnLabel } : {}),
    columns,
    rows,
  };
}

function validateProductPrice(b: Record<string, unknown>, id: string): LandingBlock | null {
  const sourceKey = parseSourceKey(b);
  const heading = parseOptionalTrimmedString(b.heading);
  const caption = parseOptionalTrimmedString(b.caption);
  return {
    id,
    type: "product-price",
    ...(sourceKey ? { sourceKey } : {}),
    ...(heading ? { heading } : {}),
    ...(caption ? { caption } : {}),
  };
}

/** Parse and validate one block from JSON; returns null if invalid. */
/** Parse the optional generic layout metadata shared by every block type. */
export function parseBlockLayout(raw: unknown): LandingBlockLayout | undefined {
  if (!isRecord(raw)) return undefined;
  const mh = raw.minHeight;
  const minHeight =
    typeof mh === "number" && Number.isFinite(mh) && mh > 0
      ? Math.round(Math.min(mh, 4000))
      : undefined;
  if (!minHeight) return undefined;
  return { minHeight };
}

/** Parse per-field style overrides (font scale) shared by every block type. */
export function parseBlockStyles(raw: unknown): LandingBlockStyles | undefined {
  if (!isRecord(raw)) return undefined;
  const out: LandingBlockStyles = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!isRecord(val)) continue;
    const fs = val.fontScale;
    const fontScale =
      typeof fs === "number" && Number.isFinite(fs)
        ? Math.min(4, Math.max(0.5, Math.round(fs * 100) / 100))
        : undefined;
    if (fontScale && fontScale !== 1) out[key] = { fontScale };
  }
  return Object.keys(out).length ? out : undefined;
}

function parseBlockVariant(
  raw: Record<string, unknown>,
  type: LandingBlockType,
  id: string,
): LandingBlock | null {
  switch (type) {
    case "hero":
      return validateHero(raw, id);
    case "feature-grid":
      return validateFeatureGrid(raw, id);
    case "package-grid":
      return validatePackageGrid(raw, id);
    case "section-nav":
      return validateSectionNav(raw, id);
    case "image-text":
      return validateImageText(raw, id);
    case "video":
      return validateVideo(raw, id);
    case "bullet-list":
      return validateBulletList(raw, id);
    case "usecases":
      return validateUsecases(raw, id);
    case "testimonials":
      return validateTestimonials(raw, id);
    case "faq":
      return validateFaq(raw, id);
    case "cta":
      return validateCta(raw, id);
    case "checkout":
      return validateCheckout(raw, id);
    case "logo-strip":
      return validateLogoStrip(raw, id);
    case "metrics":
      return validateMetrics(raw, id);
    case "integrations":
      return validateIntegrations(raw, id);
    case "comparison":
      return validateComparison(raw, id);
    case "product-price":
      return validateProductPrice(raw, id);
    default:
      return null;
  }
}

export function parseBlock(raw: unknown): LandingBlock | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id : randomId();
  const type = raw.type;
  if (typeof type !== "string" || !ALLOWED_TYPES.includes(type as LandingBlockType)) return null;
  const block = parseBlockVariant(raw, type as LandingBlockType, id);
  if (!block) return null;
  const blockLayout = parseBlockLayout(raw.blockLayout);
  const styles = parseBlockStyles(raw.styles);
  const sectionLabel = parseOptionalTrimmedString(raw.sectionLabel);
  const sectionEyebrow = parseOptionalTrimmedString(raw.sectionEyebrow);
  const hiddenTextFields = parseStringArray(raw.hiddenTextFields);
  return {
    ...block,
    ...(blockLayout ? { blockLayout } : {}),
    ...(styles ? { styles } : {}),
    ...(sectionLabel ? { sectionLabel } : {}),
    ...(sectionEyebrow ? { sectionEyebrow } : {}),
    ...(hiddenTextFields ? { hiddenTextFields } : {}),
  };
}

/** Parse blocks array; drops invalid entries. */
export function parseBlocks(raw: unknown): LandingBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: LandingBlock[] = [];
  for (const item of raw) {
    const b = parseBlock(item);
    if (b) out.push(b);
  }
  return out;
}

/** Strict: every element must be a valid block or throws via returning error string. */
export function validateBlocksArray(raw: unknown): { ok: true; blocks: LandingBlock[] } | { ok: false; error: string } {
  if (!Array.isArray(raw)) return { ok: false, error: "blocks must be an array" };
  const blocks: LandingBlock[] = [];
  for (let i = 0; i < raw.length; i++) {
    const b = parseBlock(raw[i]);
    if (!b) return { ok: false, error: `Invalid block at index ${i}` };
    blocks.push(b);
  }
  return { ok: true, blocks };
}

export function createEmptyBlock(type: LandingBlockType): LandingBlock {
  const id = randomId();
  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        heading: "New headline",
        sub: "",
        ctaLabel: "Order now",
        layout: "stacked",
        overlay: "medium",
      };
    case "feature-grid":
      return {
        id,
        type: "feature-grid",
        heading: "Features",
        items: [{ title: "Feature one", body: "Description" }],
      };
    case "package-grid":
      return {
        id,
        type: "package-grid",
        heading: "Packages",
        items: [{ title: "Pack one", body: "Details\n৳0 / unit\n• Point A" }],
      };
    case "section-nav":
      return {
        id,
        type: "section-nav",
        items: [
          { label: "Highlights", targetSourceKey: "highlights" },
          { label: "Packages", targetSourceKey: "packages" },
          { label: "Guarantee", targetSourceKey: "guarantee" },
          { label: "Reviews", targetSourceKey: "testimonials" },
          { label: "Order", targetCheckout: true },
        ],
      };
    case "image-text":
      return { id, type: "image-text", heading: "", body: "", side: "left" };
    case "video":
      return {
        id,
        type: "video",
        heading: "Watch the video",
        body: "",
      };
    case "bullet-list":
      return { id, type: "bullet-list", heading: "", items: ["Point one"] };
    case "usecases":
      return {
        id,
        type: "usecases",
        heading: "How to use",
        items: [{ title: "Use one", body: "Details" }],
      };
    case "testimonials":
      return {
        id,
        type: "testimonials",
        heading: "What customers say",
        items: [{ name: "Customer", body: "Great product!" }],
      };
    case "faq":
      return {
        id,
        type: "faq",
        heading: "FAQ",
        items: [{ q: "Question?", a: "Answer." }],
      };
    case "cta":
      return { id, type: "cta", heading: "Ready to order?", body: "", ctaLabel: "Order now" };
    case "checkout":
      return { id, type: "checkout", heading: "Quick checkout", layout: "inline" };
    case "logo-strip":
      return {
        id,
        type: "logo-strip",
        heading: "Trusted by teams at",
        items: [
          { name: "Acme" },
          { name: "Globex" },
          { name: "Initech" },
          { name: "Umbrella" },
        ],
      };
    case "metrics":
      return {
        id,
        type: "metrics",
        heading: "By the numbers",
        items: [
          { value: "99.99", label: "Uptime", suffix: "%" },
          { value: "10", label: "Customers", suffix: "k+" },
          { value: "24", label: "Support", suffix: "/7" },
          { value: "150", label: "Countries", suffix: "+" },
        ],
      };
    case "integrations":
      return {
        id,
        type: "integrations",
        heading: "Works with your stack",
        categories: ["Productivity", "Analytics", "Comms"],
        items: [
          { name: "Slack", category: "Comms" },
          { name: "Notion", category: "Productivity" },
          { name: "Segment", category: "Analytics" },
        ],
      };
    case "comparison":
      return {
        id,
        type: "comparison",
        heading: "Why teams switch to us",
        columns: [
          { label: "Us", isUs: true },
          { label: "Others" },
        ],
        rows: [
          { feature: "All-in-one workflow", values: [true, false] },
          { feature: "Transparent pricing", values: [true, false] },
          { feature: "24/7 support", values: [true, true] },
        ],
      };
    case "product-price":
      return {
        id,
        type: "product-price",
        heading: "Special offer",
        caption: "Limited time pricing",
      };
  }
}

/**
 * Insert a new block, or reposition an existing singleton, in the block list.
 *
 * Section nav is always placed at the top (before hero and other sections) —
 * the usual layout for anchor navigation. If one already exists, it is moved
 * to index 0 instead of duplicating.
 */
export function insertBlockIntoList(
  blocks: LandingBlock[],
  type: LandingBlockType,
  afterBlockId?: string,
): LandingBlock[] {
  if (type === "section-nav") {
    const existingIndex = blocks.findIndex((b) => b.type === "section-nav");
    if (existingIndex >= 0) {
      const next = [...blocks];
      const [existing] = next.splice(existingIndex, 1);
      next.unshift(existing);
      return next;
    }
    return [createEmptyBlock(type), ...blocks];
  }

  const created = createEmptyBlock(type);
  const next = [...blocks];
  const i = afterBlockId ? next.findIndex((b) => b.id === afterBlockId) : -1;
  next.splice(i < 0 ? next.length : i + 1, 0, created);
  return next;
}
