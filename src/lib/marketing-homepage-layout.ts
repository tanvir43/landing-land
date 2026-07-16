/**
 * Homepage layout beyond flat copy strings: nav links, hidden fields/sections,
 * and dynamic lists (package features, trust badges).
 * Persisted under `SiteSettings.showcaseMarketing.__layout`.
 */

import {
  defaultMarketingHomepageCopy,
  resolveMarketingHomepageCopy,
  serializeMarketingHomepageCopy,
  type MarketingHomepageCopy,
  MARKETING_HOMEPAGE_COPY_KEYS,
} from "@/lib/marketing-homepage-copy";

export type MarketingSectionId =
  | "hero"
  | "templates"
  | "features"
  | "packages"
  | "liveExample"
  | "bottomCta"
  | "footer";

export const MARKETING_SECTION_IDS: readonly MarketingSectionId[] = [
  "hero",
  "templates",
  "features",
  "packages",
  "liveExample",
  "bottomCta",
  "footer",
] as const;

export const MARKETING_SECTION_LABELS: Record<MarketingSectionId, string> = {
  hero: "Hero",
  templates: "Templates catalog",
  features: "Features / workflow",
  packages: "Packages / pricing",
  liveExample: "Live example",
  bottomCta: "Bottom CTA",
  footer: "Footer",
};

export type MarketingPackageId = "regular" | "standard" | "premium" | "custom";

export const MARKETING_PACKAGE_IDS: readonly MarketingPackageId[] = [
  "regular",
  "standard",
  "premium",
  "custom",
] as const;

export type MarketingNavLink = {
  id: string;
  label: string;
  href: string;
};

export type MarketingPackageFeatures = Record<MarketingPackageId, string[]>;

export type MarketingHomepageLayout = {
  navLinks: MarketingNavLink[];
  hiddenFields: string[];
  hiddenSections: MarketingSectionId[];
  packageFeatures: MarketingPackageFeatures;
  trustItems: string[];
};

export type MarketingHomepageDocument = {
  copy: MarketingHomepageCopy;
  layout: MarketingHomepageLayout;
  displayName: string;
};

function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function defaultPackageFeatures(copy: MarketingHomepageCopy): MarketingPackageFeatures {
  return {
    regular: [copy.pkgRegularF1, copy.pkgRegularF2, copy.pkgRegularF3, copy.pkgRegularF4, copy.pkgRegularF5, copy.pkgRegularF6].filter(
      (s) => s.trim(),
    ),
    standard: [
      copy.pkgStandardF1,
      copy.pkgStandardF2,
      copy.pkgStandardF3,
      copy.pkgStandardF4,
      copy.pkgStandardF5,
      copy.pkgStandardF6,
    ].filter((s) => s.trim()),
    premium: [
      copy.pkgPremiumF1,
      copy.pkgPremiumF2,
      copy.pkgPremiumF3,
      copy.pkgPremiumF4,
      copy.pkgPremiumF5,
      copy.pkgPremiumF6,
    ].filter((s) => s.trim()),
    custom: [copy.pkgCustomF1, copy.pkgCustomF2, copy.pkgCustomF3, copy.pkgCustomF4, copy.pkgCustomF5, copy.pkgCustomF6].filter(
      (s) => s.trim(),
    ),
  };
}

function defaultTrustItems(copy: MarketingHomepageCopy): string[] {
  return [copy.trust1, copy.trust2, copy.trust3].filter((s) => s.trim());
}

function defaultNavLinks(copy: MarketingHomepageCopy): MarketingNavLink[] {
  return [
    {
      id: "nav_signin",
      label: copy.navSignIn || "সাইন ইন",
      href: "/admin/login",
    },
  ];
}

export function defaultMarketingHomepageLayout(
  copy: MarketingHomepageCopy = defaultMarketingHomepageCopy(),
): MarketingHomepageLayout {
  return {
    navLinks: defaultNavLinks(copy),
    hiddenFields: [],
    hiddenSections: [],
    packageFeatures: defaultPackageFeatures(copy),
    trustItems: defaultTrustItems(copy),
  };
}

function isSectionId(v: unknown): v is MarketingSectionId {
  return typeof v === "string" && (MARKETING_SECTION_IDS as readonly string[]).includes(v);
}

function parseNavLinks(raw: unknown, fallback: MarketingNavLink[]): MarketingNavLink[] {
  if (!Array.isArray(raw)) return fallback;
  if (raw.length === 0) return [];
  const out: MarketingNavLink[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const src = entry as Record<string, unknown>;
    const label = String(src.label ?? "").trim().slice(0, 120);
    const href = String(src.href ?? "").trim().slice(0, 500);
    if (!label || !href) continue;
    const id = String(src.id ?? "").trim() || newId("nav");
    out.push({ id, label, href });
  }
  return out;
}

function parseStringList(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .map((v) => (typeof v === "string" ? v.trim().slice(0, 500) : ""))
    .filter(Boolean);
}

function parsePackageFeatures(
  raw: unknown,
  fallback: MarketingPackageFeatures,
): MarketingPackageFeatures {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  const src = raw as Record<string, unknown>;
  const out = { ...fallback };
  for (const id of MARKETING_PACKAGE_IDS) {
    if (Array.isArray(src[id])) {
      out[id] = parseStringList(src[id], fallback[id]);
    }
  }
  return out;
}

export function parseMarketingHomepageLayout(
  raw: unknown,
  copy: MarketingHomepageCopy,
): MarketingHomepageLayout {
  const defaults = defaultMarketingHomepageLayout(copy);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaults;
  const blob = raw as Record<string, unknown>;
  const layoutRaw =
    blob.__layout && typeof blob.__layout === "object" && !Array.isArray(blob.__layout)
      ? (blob.__layout as Record<string, unknown>)
      : blob;

  const hiddenFields = Array.isArray(layoutRaw.hiddenFields)
    ? layoutRaw.hiddenFields
        .filter((v): v is string => typeof v === "string" && v.trim() !== "")
        .map((v) => v.trim())
    : [];
  const hiddenSections = Array.isArray(layoutRaw.hiddenSections)
    ? layoutRaw.hiddenSections.filter(isSectionId)
    : [];

  return {
    navLinks: parseNavLinks(layoutRaw.navLinks, defaults.navLinks),
    hiddenFields,
    hiddenSections,
    packageFeatures: parsePackageFeatures(layoutRaw.packageFeatures, defaults.packageFeatures),
    trustItems: parseStringList(layoutRaw.trustItems, defaults.trustItems),
  };
}

/** Build persistable showcaseMarketing JSON (copy overrides + __layout). */
export function serializeMarketingHomepageDocument(
  doc: Omit<MarketingHomepageDocument, "displayName">,
  displayName = "Sniporder",
): Record<string, unknown> {
  const copyOverrides = serializeMarketingHomepageCopy(doc.copy, displayName);
  // Sync first trust / nav / package feat slots back into copy for older readers.
  const layout = doc.layout;
  const synced: Record<string, string> = { ...copyOverrides };
  if (layout.navLinks[0]?.label) synced.navSignIn = layout.navLinks[0].label;
  layout.trustItems.forEach((t, i) => {
    const key = `trust${i + 1}` as keyof MarketingHomepageCopy;
    if (i < 3 && MARKETING_HOMEPAGE_COPY_KEYS.includes(key as never)) {
      synced[key] = t;
    }
  });

  return {
    ...synced,
    __layout: {
      navLinks: layout.navLinks,
      hiddenFields: layout.hiddenFields,
      hiddenSections: layout.hiddenSections,
      packageFeatures: layout.packageFeatures,
      trustItems: layout.trustItems,
    },
  };
}

export function resolveMarketingHomepageDocument(
  raw: unknown,
  displayName = "Sniporder",
): MarketingHomepageDocument {
  const copy = resolveMarketingHomepageCopy(raw, displayName);
  const layout = parseMarketingHomepageLayout(raw, copy);
  return { copy, layout, displayName };
}

export function createNavLink(partial?: Partial<MarketingNavLink>): MarketingNavLink {
  return {
    id: partial?.id?.trim() || newId("nav"),
    label: partial?.label?.trim() || "New link",
    href: partial?.href?.trim() || "/templates",
  };
}

export function fieldLabel(key: string): string {
  if (key.startsWith("pkg") && /F\d$/.test(key)) return key;
  const map: Record<string, string> = {
    heroPill: "Hero badge",
    heroHeadlineLead: "Hero headline (lead)",
    heroHeadlineAccent: "Hero headline (accent)",
    heroDescription: "Hero description",
    heroCtaPrimary: "Hero primary CTA",
    heroCtaSecondary: "Hero secondary CTA",
    packagesTitle: "Packages title",
    packagesSubtitle: "Packages subtitle",
    packagesSeeAll: "See all packages",
    packagesOfferBadge: "Offer badge",
  };
  return map[key] ?? key;
}
