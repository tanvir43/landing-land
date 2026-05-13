# Maslama landing theme system — blueprint for humans & LLMs

**বাংলা সারাংশ:** এই ফাইলটি Maslama অ্যাপে ল্যান্ডিং পেজের থিম **কীভাবে সংজ্ঞায়িত ও রেন্ডার হয়** তার টেকনিক্যাল ব্লুপ্রিন্ট। এটি ChatGPT বা Gemini-কে দিয়ে ভবিষ্যতে ইমপ্রুভমেন্ট/কাস্টমাইজেশনের জন্য **Cursor-এ দেওয়ার মতো প্রম্পট** লেখাতে ব্যবহার করুন। থিম এখানে “AI-generated image” নয় — এটি **JSON (`LandingTheme`) + `landingThemeStyle()` থেকে CSS ভেরিয়েবল**।

---

## 1. What “theme” means in this codebase

- **Authored theme** is a small JSON object stored per landing page (`LandingPage.theme` in PostgreSQL via Prisma).
- **Runtime theme** is that JSON parsed into `LandingTheme`, then expanded into many **CSS custom properties** (`--lp-*`) on the page root via `landingThemeStyle()` in `src/lib/landing-theme.ts`.
- **Templates** (in `src/lib/landing-templates/catalog/*.ts`) each ship a preset `theme` object; creating or swapping a template **copies** that preset onto the page (along with blocks).
- **No separate “theme generator” service**: colors are chosen by template authors or admins in the editor; the app **derives** scales, checkout CTA colors, and contrast-safe “ink” colors in code.

---

## 2. Canonical TypeScript shape (`LandingTheme`)

Defined in `src/lib/landing-blocks.ts`. All fields are **optional**; missing values fall back to defaults inside `landingThemeStyle`.

| Field | Type | Meaning |
|-------|------|---------|
| `primary` | `#rgb` or `#rrggbb` hex string | Brand / primary UI color |
| `accent` | hex string | Accent; also drives **checkout primary button** fill when it contrasts well on surfaces |
| `bgStyle` | `"light"` \| `"dark"` | Picks built-in neutral palette defaults (background, surface, text, border) |
| `defaultLocale` | `"en"` \| `"bn"` | Hint for theme-level typography defaults; **page copy locale** is `LandingPage.locale` (separate field in DB) |
| `fontDisplay` | `"sans"` \| `"serif"` | `"serif"` sets `--lp-font-display` to editorial serif stacks (e.g. Fraunces + Noto Serif Bengali) |
| `themeVariant` | slug string (`^[a-z0-9-]{2,48}$`) | **R1 / R2 / R3 only:** selects a curated palette from `src/lib/landing-theme-variants.ts` — merges `primary` / `accent` / `bgStyle` / `fontDisplay` and optional **surface pack** (`--lp-bg`, `--lp-surface`, …) while keeping layout code unchanged |

**Parsing:** `parseTheme(raw)` normalizes hex (`normalizeThemeHex`), drops unknown enum values, maps legacy `bengaliFirst: true|false` → `defaultLocale: "bn"|"en"`, and accepts `themeVariant` when it matches the slug pattern.

**Minimal valid examples:**

```json
{}
```

```json
{
  "primary": "#064e3b",
  "accent": "#fbbf24",
  "bgStyle": "light",
  "fontDisplay": "sans"
}
```

```json
{
  "primary": "#B91C1C",
  "accent": "#F59E0B",
  "bgStyle": "light",
  "defaultLocale": "bn",
  "fontDisplay": "serif"
}
```

---

## 3. Where theme lives (data flow)

1. **Database:** `LandingPage.theme` — JSON column, default `{}`.
2. **API:** `POST/PATCH` `/api/landing-pages` accepts `theme` object; template creation merges the template’s preset theme with an optional `themeVariant` body field (defaults to the family’s first palette for R1/R2/R3).
3. **Admin UI:** `LandingPageEditor` holds React state from `parseTheme(initial.theme)`; Settings tab edits colors / light-dark / fonts; **Brand palette** chips (R1/R2/R3) re-apply curated mixes; **Theme preset strip** loads `/api/landing-templates` and applies another template’s `theme` **without replacing blocks** (R1/R2/R3 picks receive a default variant merge on apply).
4. **Public / preview:** `LandingPageView` merges `landingThemeStyle(theme)` onto the root `<div style={...}>` and sets `fontFamily` from **page** `locale` (`en` → `--lp-font-sans-en`, `bn` → `--lp-font-sans-bn`).

Key files:

- `src/lib/landing-blocks.ts` — types, `parseTheme`, `normalizeThemeHex`
- `src/lib/landing-theme.ts` — `landingThemeStyle`, contrast helpers, primary scale, checkout CTA resolution, **curated surface packs** when `themeVariant` resolves
- `src/lib/landing-theme-variants.ts` — R1/R2/R3 palette registry + `mergeTemplateThemeWithVariant`
- `src/components/landing-builder/LandingPageView.tsx` — applies CSS variables to shell
- `src/lib/landing-templates/types.ts` — `LandingTemplate.theme` is `LandingTheme`
- `src/components/admin/ThemePresetStrip.tsx` — quick-apply presets from catalog

---

## 4. CSS token surface (`--lp-*`)

Components should prefer **`var(--lp-…)`** instead of hard-coded Tailwind palette colors when building theme-aware UI.

**Brand & derived:**

- `--lp-primary`, `--lp-primary-ink` — primary fill + contrasting text
- `--lp-primary-50` … `--lp-primary-900` — tonal ramp **computed from** `primary` (HSL lightness sweep)
- `--lp-accent`, `--lp-accent-ink`
- `--lp-order-cta-bg`, `--lp-order-cta-text` — checkout button; **derived from accent hue** with WCAG-ish contrast checks against page surfaces; very dark warm “mud” fills fall back to `--lp-primary`

**Surfaces:** defaults from `bgStyle` (`light` / `dark`), **unless** a valid `themeVariant` supplies a curated surface pack (R1/R2/R3).

**Typography & layout:**

- `--lp-font-display`, `--lp-font-sans-en`, `--lp-font-sans-bn`
- Fluid scale: `--lp-text-xs` … `--lp-text-5xl`
- `--lp-leading-en`, `--lp-leading-bn`
- Radius, shadows, motion, section spacing: `--lp-radius-*`, `--lp-shadow-*`, `--lp-ease`, `--lp-duration-*`, `--lp-section-y`

Full behavioral documentation is in the JSDoc above `landingThemeStyle()` in `src/lib/landing-theme.ts`.

**Light vs dark defaults (when colors omitted):**

- Light: primary `#064e3b`, accent `#fbbf24`, cream/neutral surfaces
- Dark: primary `#10b981`, accent `#fbbf24`, charcoal surfaces

---

## 5. Per-block color overrides (not in `LandingTheme`)

Some blocks allow optional hex overrides that **bypass** theme defaults for that button only, e.g. hero `ctaButtonColor` / `ctaButtonTextColor`, CTA block `ctaButtonColor` / `ctaButtonTextColor`. These use the same hex normalization rules.

---

## 6. Templates vs generic renderers

- Each **template** has `templateId` stored on the page and may use a **bespoke renderer** (`src/components/landing-builder/templates/registry.ts`) or the **generic** block list.
- **Theme JSON works across both**: bespoke layouts still consume `--lp-*` tokens where implemented.
- Changing **template** via “Change theme” modal can replace **blocks + theme**; the **preset strip** only swaps **theme**.

---

## 7. Tier / access (not part of theme JSON)

Templates can be `free` or `premium`; tenant unlock flags and admin plans affect whether a preset appears **locked** in the gallery. This does not change the `LandingTheme` schema.

---

## 8. How to ask ChatGPT / Gemini for a good “Cursor prompt”

Paste this file (or its sections 2–5), then ask for output in a structure like:

1. **Goal** — what user-visible change is wanted (e.g. new token, new default, dark-mode tweak).
2. **Constraints** — must stay compatible with `parseTheme`, Prisma JSON, existing `--lp-*` consumers.
3. **Files to touch** — likely `landing-theme.ts`, `landing-blocks.ts`, specific block components, maybe template catalog TS files.
4. **Acceptance criteria** — e.g. contrast behavior, backwards compatibility for `{}` theme, no breaking API shape.

**Example instruction to another LLM:**

> Read the attached Maslama theme blueprint. The user wants: [describe change]. Produce a single markdown bullet list: (a) exact schema diff for `LandingTheme` if any, (b) which `--lp-*` variables to add or remap, (c) files and functions to edit, (d) edge cases (missing hex, dark mode, checkout CTA fallback). Write it so a developer can paste it into Cursor as the implementation prompt.

---

## 9. Version note

This blueprint reflects the codebase as of its authoring date. If `LandingTheme` or `landingThemeStyle` changes, update section 2 and section 4 to match `src/lib/landing-blocks.ts` and `src/lib/landing-theme.ts`.
