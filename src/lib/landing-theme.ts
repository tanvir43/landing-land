import type { CSSProperties } from "react";
import { normalizeThemeHex, type LandingTheme } from "@/lib/landing-blocks";
import { getCategorySkinPreset } from "@/lib/landing-category-skins";
import { getEducationalSkinPreset } from "@/lib/educational-theme";
import { getLandingThemeVariantById } from "@/lib/landing-theme-variants";

/**
 * Resolved defaults for every token, split between light and dark page
 * backgrounds. `primary` and `accent` fall back to the historical
 * emerald/amber palette so pages created before the themeable-renderer
 * landed still look identical until someone picks a template.
 */
const LIGHT_DEFAULTS = {
  primary: "#064e3b",
  accent: "#fbbf24",
  bg: "#fafdf9",
  surface: "#ffffff",
  surfaceAlt: "#f5f5f5",
  text: "#171717",
  muted: "#525252",
  border: "#e5e5e5",
} as const;

const DARK_DEFAULTS = {
  primary: "#10b981",
  accent: "#fbbf24",
  bg: "#0a0a0a",
  surface: "#171717",
  surfaceAlt: "#262626",
  text: "#f5f5f5",
  /** Slightly brighter than neutral-400 so small labels stay legible on charcoal. */
  muted: "#c4c4c4",
  /** Separates cards from `#171717` / `#0a0a0a` without looking like a harsh hairline. */
  border: "#3f3f3f",
} as const;

/**
 * Pick a text/foreground color (ink) that has sufficient contrast against
 * the given background hex. Uses BT.709 luminance; everything brighter
 * than ~55% luma gets near-black ink, darker gets white ink. Returns the
 * provided `fallback` for malformed/missing hex values.
 */
export function pickContrastingInkForHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return fallback;
  let v = m[1];
  if (v.length === 3) v = v.split("").map((c) => c + c).join("");
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return L > 0.55 ? "#0a0a0a" : "#ffffff";
}

/**
 * Parse a `#rgb` / `#rrggbb` hex string into HSL (hue 0–360, sat/light
 * 0–1). Returns `null` for malformed input so callers can fall back to
 * a literal color without throwing. Used by the primary-color scale
 * generator below to derive 50..900 tints from a single template hex.
 */
function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let v = m[1];
  if (v.length === 3) v = v.split("").map((c) => c + c).join("");
  const r = parseInt(v.slice(0, 2), 16) / 255;
  const g = parseInt(v.slice(2, 4), 16) / 255;
  const b = parseInt(v.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let hh = ((h % 360) + 360) % 360;
  hh /= 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const r = hue2rgb(p, q, hh + 1 / 3);
  const g = hue2rgb(p, q, hh);
  const b = hue2rgb(p, q, hh - 1 / 3);
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[r, g, b]
    .map((n) => clamp(n).toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * Sweep accent hue across lightness and pick the fill with the **strongest**
 * minimum contrast vs page surfaces among samples that clear `minContrast`.
 * Avoids pale “boosted” accents that barely pass math but disappear on cream UI.
 */
function bestCheckoutFillFromAccentHue(
  accentHex: string,
  minVsSurface: (hex: string) => number,
  minContrast: number,
): string | null {
  const hsl = hexToHsl(accentHex);
  if (!hsl) return null;
  const h = ((hsl.h % 360) + 360) % 360;
  const s = Math.min(1, Math.max(0.42, hsl.s * 0.92 + 0.08));

  let bestHex: string | null = null;
  let bestL = -1;
  let bestMinC = -1;
  for (let li = 10; li <= 48; li += 2) {
    const l = li / 100;
    const [r, g, b] = hslToRgb(h, s, l);
    const hex = rgbToHex(r, g, b);
    const minC = minVsSurface(hex);
    if (minC < minContrast) continue;
    /* Prefer lighter fills when several pass contrast — avoids muddy near-black browns from gold accents. */
    if (l > bestL + 0.015 || (Math.abs(l - bestL) <= 0.015 && minC > bestMinC)) {
      bestL = l;
      bestMinC = minC;
      bestHex = hex;
    }
  }
  return bestHex;
}

function resolveOrderCtaFromAccent(
  accentHex: string,
  defaults: { bg: string; surface: string; surfaceAlt: string },
  primaryHex: string,
  bgStyleDark: boolean,
): { bg: string; ink: string } {
  const surfaces = [defaults.bg, defaults.surface, defaults.surfaceAlt] as const;
  const minVsSurface = (hex: string) =>
    Math.min(...surfaces.map((s) => wcagContrastRatio(hex, s)));

  /* Light pages: aim near WCAG UI contrast; relax in steps before primary fallback. */
  const strict = bgStyleDark ? 2.55 : 3.15;
  const medium = bgStyleDark ? 2.35 : 2.85;
  const relaxed = 2.45;

  const fill =
    bestCheckoutFillFromAccentHue(accentHex, minVsSurface, strict) ??
    bestCheckoutFillFromAccentHue(accentHex, minVsSurface, medium) ??
    bestCheckoutFillFromAccentHue(accentHex, minVsSurface, relaxed);

  if (fill) {
    const hslF = hexToHsl(fill);
    /* Very dark warm fills (typical with gold/amber accents) read as mud-brown — use primary for a standard commerce CTA. */
    if (
      hslF &&
      hslF.l <= 0.28 &&
      hslF.h >= 16 &&
      hslF.h <= 82 &&
      hslF.s >= 0.32
    ) {
      return {
        bg: primaryHex,
        ink: pickContrastingInkForHex(primaryHex, "#ffffff"),
      };
    }
    return { bg: fill, ink: pickOrderCtaInk(fill) };
  }

  return {
    bg: primaryHex,
    ink: pickContrastingInkForHex(primaryHex, "#ffffff"),
  };
}

/** Near-pure ink on light fills so amber / lime CTAs stay WCAG-solid. */
function pickOrderCtaInk(bgHex: string): string {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(bgHex.trim());
  if (!m) return "#ffffff";
  let v = m[1];
  if (v.length === 3) v = v.split("").map((c) => c + c).join("");
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.55 ? "#000000" : "#ffffff";
}

function hexToRgbTuple(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let v = m[1];
  if (v.length === 3) v = v.split("").map((c) => c + c).join("");
  return [
    parseInt(v.slice(0, 2), 16),
    parseInt(v.slice(2, 4), 16),
    parseInt(v.slice(4, 6), 16),
  ];
}

function wcagRelativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio between two hex fills (non-text UI uses ~3:1 as ideal; we gate earlier). */
function wcagContrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgbTuple(hexA);
  const b = hexToRgbTuple(hexB);
  if (!a || !b) return 21;
  const La = wcagRelativeLuminance(a);
  const Lb = wcagRelativeLuminance(b);
  const lighter = Math.max(La, Lb);
  const darker = Math.min(La, Lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Target lightness (0–1) for each step of the primary color scale. The
 * ramp is intentionally wider than a straight geometric interpolation
 * so the extremes (50 / 900) stay readable against surfaces in both
 * light and dark modes. 500 is the nominal "base" step and sits close
 * to the authored hex's perceptual anchor.
 */
const PRIMARY_SCALE_LIGHTNESS: Array<[number, number]> = [
  [50, 0.97],
  [100, 0.93],
  [200, 0.85],
  [300, 0.75],
  [400, 0.63],
  [500, 0.5],
  [600, 0.42],
  [700, 0.34],
  [800, 0.26],
  [900, 0.18],
];

/**
 * Derive a 10-step tonal ramp (50..900) from a single primary hex by
 * holding hue + saturation roughly constant and remapping lightness.
 * Very light steps (50/100) have their saturation dampened so tints
 * don't look neon; very dark steps keep full saturation for ink-on-
 * surface contrast. Invalid hex falls back to the literal color for
 * every step so the page still renders.
 */
function buildPrimaryScale(primary: string): Record<number, string> {
  const hsl = hexToHsl(primary);
  const out: Record<number, string> = {};
  if (!hsl) {
    for (const [step] of PRIMARY_SCALE_LIGHTNESS) out[step] = primary;
    return out;
  }
  const h = ((hsl.h % 360) + 360) % 360;
  for (const [step, targetL] of PRIMARY_SCALE_LIGHTNESS) {
    let sAdj = hsl.s;
    if (step <= 100) sAdj = hsl.s * 0.55;
    else if (step <= 200) sAdj = hsl.s * 0.75;
    else if (step >= 800) sAdj = Math.min(1, hsl.s * 0.95);
    out[step] =
      `hsl(${h.toFixed(2)} ${(sAdj * 100).toFixed(2)}% ${(targetL * 100).toFixed(2)}%)`;
  }
  return out;
}

/**
 * Build a primary-tinted glow shadow for premium CTA buttons / hero
 * accent lifts. Falls back to a neutral indigo glow if the primary hex
 * is malformed.
 */
function buildPrimaryGlow(primary: string): string {
  const hsl = hexToHsl(primary);
  if (!hsl) {
    return "0 20px 45px -12px rgba(79, 70, 229, 0.45)";
  }
  const h = ((hsl.h % 360) + 360) % 360;
  const s = Math.max(0.35, hsl.s) * 100;
  return `0 22px 45px -14px hsla(${h.toFixed(2)} ${s.toFixed(2)}% 50% / 0.45)`;
}

/**
 * Build the inline `style` object that exposes landing-page theme tokens
 * to block components as CSS custom properties. Callers spread this onto
 * the page shell's root element; every themeable class below the shell
 * reads the values via `var(--lp-*)`.
 *
 * The token surface is a strict superset of the pre-Phase-1 set — every
 * variable the older bespoke renderers read (`--lp-primary`,
 * `--lp-radius-lg`, `--lp-shadow-soft`, etc.) still resolves to the same
 * value, so existing templates keep rendering byte-for-byte identical.
 *
 * Core brand tokens:
 * - `--lp-primary` / `--lp-primary-ink`: brand color + contrasting text
 * - `--lp-conversion-cta-bg` / `--lp-conversion-cta-text`: hero / sticky /
 *   closing-band primary action fills (curated category `surfaces.cta`
 *   when present; otherwise same as primary)
 * - `--lp-order-cta-bg`: checkout primary button fill (explicit
 *   `surfaces.cta` when present; else accent hue sweep; **very dark warm
 *   mud** falls back to `--lp-primary`)
 * - `--lp-order-cta-text`: contrasting label color on `--lp-order-cta-bg`
 * - `--lp-topbar` / `--lp-topbar-ink`: optional strip chrome when the
 *   surface pack defines `topbar` (announcement / contact bar)
 * - `--lp-primary-50..900`: auto-derived tonal scale (see
 *   `buildPrimaryScale`) for subtle backgrounds, borders, pressed
 *   states, and dark ink variants
 * - `--lp-accent` / `--lp-accent-ink`: accent color + contrasting text
 *
 * Surface tokens:
 * - `--lp-bg`: page background
 * - `--lp-surface` / `--lp-surface-alt`: card + subtle panel backgrounds
 * - `--lp-text` / `--lp-muted`: default body + secondary text
 *   (Use `--lp-text` for section headings on `--lp-bg` / `--lp-surface`;
 *   avoid raw `--lp-primary` on those surfaces — a dark brand hex can
 *   disappear on dark mode while it still works on buttons.)
 * - `--lp-border`: low-emphasis separators and card outlines
 * - `--lp-highlight`: optional soft band tint (`var(--lp-highlight, …)` in
 *   section shells; omitted when the surface pack has no `highlight`)
 * Typography:
 * - `--lp-font-sans-en` / `--lp-font-sans-bn`: locale-aware body sans
 *   stacks. The root layout registers Inter (EN) and Noto Sans Bengali
 *   (BN) via `next/font` and exposes them as `--font-sans-en` /
 *   `--font-sans-bn`; these landing-scoped tokens re-expose the same
 *   family with a safe system fallback. Bespoke renderers read the
 *   token that matches the page's `locale` so a BN page gets Bengali
 *   conjunct-safe glyphs without affecting EN pages (and vice versa).
 * - `--lp-font-display`: display-heading font stack; `inherit` unless
 *   the template opts into `fontDisplay: "serif"`, in which case it
 *   resolves to the Fraunces (EN) + Noto Serif Bengali (BN) stack
 *   registered in the root layout.
 * - `--lp-text-xs | sm | base | lg | xl | 2xl | 3xl | 4xl | 5xl`:
 *   fluid `clamp()` type scale. Each step grows with viewport width so
 *   a single `font-size: var(--lp-text-4xl)` reads well from 360px to
 *   1440px without per-breakpoint overrides.
 * - `--lp-leading-en` (1.5) / `--lp-leading-bn` (1.7): locale-aware
 *   line height. Bengali glyphs have taller ascenders/descenders, so
 *   bespoke renderers pick the BN token when the page locale is `bn`.
 *
 * Geometry + depth:
 * - `--lp-radius-sm | md | lg | xl`: radius scale. `--lp-radius-lg`
 *   (20px) is the legacy token retained for back-compat with existing
 *   food-spice-market / bd-food / fashion-noir renderers.
 * - `--lp-shadow-sm | md | lg`: neutral depth ramp for cards.
 * - `--lp-shadow-glow`: primary-tinted glow for premium CTA buttons.
 * - `--lp-shadow-soft`: legacy diffuse drop shadow retained for older
 *   renderers.
 *
 * Motion + rhythm:
 * - `--lp-ease`: shared easing curve for hover / reveal transitions.
 * - `--lp-duration-fast` (150ms) / `--lp-duration-base` (260ms):
 *   transition timings used by bespoke renderers' hover lifts and
 *   IntersectionObserver fade-ins.
 * - `--lp-section-y`: fluid vertical section padding
 *   (`clamp(48px, 8vw, 112px)`) so hero / feature / cta sections
 *   breathe consistently across viewport widths.
 */
export function landingThemeStyle(
  theme: LandingTheme,
  templateId?: string | null,
): CSSProperties {
  const categoryPreset =
    templateId?.trim() && theme.commerceCategorySkin?.trim()
      ? getCategorySkinPreset(templateId.trim(), theme.commerceCategorySkin.trim())
      : undefined;

  const educationalPreset =
    categoryPreset != null
      ? undefined
      : templateId?.trim() && theme.educationalSkin?.trim()
        ? getEducationalSkinPreset(templateId.trim(), theme.educationalSkin.trim())
        : undefined;

  const variantPreset =
    categoryPreset != null || educationalPreset != null
      ? undefined
      : theme.themeVariant
        ? getLandingThemeVariantById(theme.themeVariant)
        : undefined;

  const skinTheme = categoryPreset?.theme ?? educationalPreset?.theme;
  const skinSurfaces = categoryPreset?.surfaces ?? educationalPreset?.surfaces;

  const dark =
    theme.bgStyle === "dark" ||
    (!theme.bgStyle && skinTheme?.bgStyle === "dark") ||
    (!theme.bgStyle && !skinTheme && variantPreset?.theme.bgStyle === "dark");
  const defaults = dark ? DARK_DEFAULTS : LIGHT_DEFAULTS;

  const surf = skinSurfaces ?? variantPreset?.surfaces;
  const surfacesResolved = surf
    ? {
        bg: surf.bg,
        surface: surf.surface,
        surfaceAlt: surf.surfaceAlt,
        text: surf.text,
        muted: surf.muted,
        border: surf.border,
        cta: surf.cta,
        topbar: surf.topbar,
        highlight: surf.highlight,
      }
    : {
        bg: defaults.bg,
        surface: defaults.surface,
        surfaceAlt: defaults.surfaceAlt,
        text: defaults.text,
        muted: defaults.muted,
        border: defaults.border,
        cta: undefined as string | undefined,
        topbar: undefined as string | undefined,
        highlight: undefined as string | undefined,
      };

  const primary =
    normalizeThemeHex(theme.primary) ??
    normalizeThemeHex(skinTheme?.primary) ??
    normalizeThemeHex(variantPreset?.theme.primary) ??
    defaults.primary;
  const accent =
    normalizeThemeHex(theme.accent) ??
    normalizeThemeHex(skinTheme?.accent) ??
    normalizeThemeHex(variantPreset?.theme.accent) ??
    defaults.accent;

  const fontDisplayResolved =
    theme.fontDisplay === "serif"
      ? "serif"
      : theme.fontDisplay === "sans"
        ? "sans"
        : skinTheme?.fontDisplay === "serif"
          ? "serif"
          : skinTheme?.fontDisplay === "sans"
            ? "sans"
            : variantPreset?.theme.fontDisplay === "serif"
              ? "serif"
              : "sans";
  const fontDisplay =
    fontDisplayResolved === "serif"
      ? "var(--font-display-en), var(--font-display-bn), serif"
      : "inherit";

  const scale = buildPrimaryScale(primary);
  const shadowGlow = buildPrimaryGlow(primary);
  const primaryInk = pickContrastingInkForHex(primary, "#ffffff");

  const explicitCtaFill = normalizeThemeHex(surfacesResolved.cta);
  const orderResolved = explicitCtaFill
    ? { bg: explicitCtaFill, ink: pickOrderCtaInk(explicitCtaFill) }
    : resolveOrderCtaFromAccent(
        accent,
        {
          bg: surfacesResolved.bg,
          surface: surfacesResolved.surface,
          surfaceAlt: surfacesResolved.surfaceAlt,
        },
        primary,
        dark,
      );
  const orderCtaBg = orderResolved.bg;
  const orderCtaText = orderResolved.ink;

  const conversionCtaBg = explicitCtaFill ?? primary;
  const conversionCtaText = explicitCtaFill ? pickOrderCtaInk(explicitCtaFill) : primaryInk;

  const topbarFill = normalizeThemeHex(surfacesResolved.topbar);
  const topbarInk = topbarFill ? pickContrastingInkForHex(topbarFill, "#ffffff") : undefined;
  const highlightFill = normalizeThemeHex(surfacesResolved.highlight);

  return {
    "--lp-primary": primary,
    "--lp-primary-ink": primaryInk,
    "--lp-order-cta-bg": orderCtaBg,
    "--lp-order-cta-text": orderCtaText,
    "--lp-conversion-cta-bg": conversionCtaBg,
    "--lp-conversion-cta-text": conversionCtaText,
    ...(topbarFill ? { "--lp-topbar": topbarFill, "--lp-topbar-ink": topbarInk } : {}),
    ...(highlightFill ? { "--lp-highlight": highlightFill } : {}),
    "--lp-accent": accent,
    "--lp-accent-ink": pickContrastingInkForHex(accent, "#0a0a0a"),
    "--lp-bg": surfacesResolved.bg,
    "--lp-surface": surfacesResolved.surface,
    "--lp-surface-alt": surfacesResolved.surfaceAlt,
    "--lp-text": surfacesResolved.text,
    "--lp-muted": surfacesResolved.muted,
    "--lp-border": surfacesResolved.border,
    "--lp-font-display": fontDisplay,
    "--lp-font-sans-en":
      "var(--font-sans-en), ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    "--lp-font-sans-bn":
      "var(--font-sans-bn), var(--font-sans-en), ui-sans-serif, system-ui, sans-serif",
    "--lp-radius-lg": "20px",
    "--lp-shadow-soft": "0 20px 40px -24px rgba(17, 12, 8, 0.35)",

    "--lp-primary-50": scale[50],
    "--lp-primary-100": scale[100],
    "--lp-primary-200": scale[200],
    "--lp-primary-300": scale[300],
    "--lp-primary-400": scale[400],
    "--lp-primary-500": scale[500],
    "--lp-primary-600": scale[600],
    "--lp-primary-700": scale[700],
    "--lp-primary-800": scale[800],
    "--lp-primary-900": scale[900],

    "--lp-text-xs": "clamp(0.72rem, 0.70rem + 0.10vw, 0.78rem)",
    "--lp-text-sm": "clamp(0.82rem, 0.80rem + 0.12vw, 0.92rem)",
    "--lp-text-base": "clamp(0.95rem, 0.92rem + 0.18vw, 1.05rem)",
    "--lp-text-lg": "clamp(1.05rem, 1.00rem + 0.28vw, 1.20rem)",
    "--lp-text-xl": "clamp(1.20rem, 1.10rem + 0.50vw, 1.50rem)",
    "--lp-text-2xl": "clamp(1.45rem, 1.25rem + 0.95vw, 1.95rem)",
    "--lp-text-3xl": "clamp(1.80rem, 1.45rem + 1.70vw, 2.60rem)",
    "--lp-text-4xl": "clamp(2.30rem, 1.70rem + 2.80vw, 3.50rem)",
    "--lp-text-5xl": "clamp(2.80rem, 1.95rem + 4.00vw, 4.50rem)",

    "--lp-leading-en": "1.5",
    "--lp-leading-bn": "1.7",

    "--lp-radius-sm": "6px",
    "--lp-radius-md": "12px",
    "--lp-radius-xl": "28px",

    "--lp-shadow-sm":
      "0 1px 2px rgba(15, 23, 42, 0.06), 0 1px 1px rgba(15, 23, 42, 0.04)",
    "--lp-shadow-md":
      "0 8px 20px -12px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)",
    "--lp-shadow-lg":
      "0 24px 48px -20px rgba(15, 23, 42, 0.28), 0 8px 18px -10px rgba(15, 23, 42, 0.12)",
    "--lp-shadow-glow": shadowGlow,

    "--lp-ease": "cubic-bezier(.2,.7,.1,1)",
    "--lp-duration-fast": "150ms",
    "--lp-duration-base": "260ms",

    "--lp-section-y": "clamp(48px, 8vw, 112px)",
  } as CSSProperties;
}
