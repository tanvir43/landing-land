# Template + category skin architecture

**Purpose:** Evolve Maslama’s landing system from **template + mood variants** into **template (layout) × curated category skin (commerce atmosphere)** — same structure and renderer, controlled palettes only.

**Related:** [`THEME_SYSTEM_BLUEPRINT.md`](./THEME_SYSTEM_BLUEPRINT.md), `src/lib/landing-theme-variants.ts`, `src/lib/landing-theme.ts`, `src/lib/landing-blocks.ts`.

---

## 1. Skin architecture

### Layers (outside → inside)

| Layer | Responsibility | Mutates layout? | Example |
|-------|----------------|-----------------|---------|
| **Template (`templateId`)** | Block graph, bespoke renderer choice, spacing tokens (`--lp-section-y`, radii), component repertoire | Yes (structure) | `minimal-fast-commerce`, `flash-deal-funnel`, `story-led-trust-commerce` |
| **Route family (R1 / R2 / R3)** | Maps 1:1 to the three commerce templates above — “fast minimal”, “flash funnel”, “story trust” | Implicit via template | R1 ↔ MFC, R2 ↔ FDF, R3 ↔ SLTR |
| **Category skin (`commerceCategorySkin`)** | Curated **primary/accent/bgStyle/fontDisplay**, optional **surface pack**, optional **commerce tone metadata** for future CTA bias | No — tokens only | `organic-food-grocery`, `electronics-gadgets`, `fashion`, `garments` |
| **Per-page overrides (advanced)** | Rare escapes (hero `ctaButtonColor`, etc.) | No | Optional hex on specific blocks |

**Invariant:** Category skin never changes `templateId`, block types, or renderer imports. It only changes **theme JSON** that becomes `--lp-*` via `landingThemeStyle()`.

### Curated matrix (not random theming)

Skins are **pre-approved rows** in a registry keyed by **`(templateId, commerceCategorySkin)`**. Tenants pick from the matrix; there is **no free-form brand hex** in the default happy path (existing advanced overrides stay exceptional).

### Relation to today’s `themeVariant`

Today, `themeVariant` ids (e.g. `mfc-canopy`, `fdf-signal`) encode **named mood palettes** per template. The evolution path:

1. **Introduce** `commerceCategorySkin` as the primary mental model in admin (“Industry skin”).
2. **Implement** each cell as the same shape as `LandingCuratedThemeVariant` today (`theme` + optional `surfaces`).
3. **Migrate** mood labels to **category-first labels** where they align, or keep legacy ids as aliases so old pages render unchanged.

---

## 2. Theme token system

### Persisted (`LandingTheme` extension)

Add an optional, validated field:

```ts
/** Curated commerce vertical — drives category skin resolution with templateId. */
commerceCategorySkin?: string; // slug ^[a-z0-9-]{2,48}$
```

**Resolution priority** (runtime + save):

1. If `(templateId, commerceCategorySkin)` resolves to a registry row → apply that row’s `theme` + surfaces (same rules as current variants).
2. Else if `themeVariant` resolves (legacy) → current behavior.
3. Else → template catalog defaults + `landingThemeStyle` fallbacks.

**Optional consolidation:** Persist only `commerceCategorySkin` and derive display from registry; map legacy `themeVariant` reads to the nearest category skin for one release.

### Derived (`landingThemeStyle`)

No change to consumer components: they keep using `var(--lp-primary)`, `--lp-surface`, `--lp-order-cta-bg)`, etc. Category skin only affects **inputs** to the existing pipeline:

- `primary`, `accent`, `bgStyle`, `fontDisplay`
- Optional surface pack → `--lp-bg`, `--lp-surface`, `--lp-text`, …

### Future tokens (optional)

If you need **CTA psychology** without new hex fields:

- **`commerceTone`** on registry row: `"fresh" | "precision" | "luxury" | "urgent"` → small conditional branches inside `landing-theme.ts` (e.g. checkout button prefers accent vs primary). Keep **logic centralized** — not per-template random CSS.

---

## 3. Category skin object structure

Align with `LandingCuratedThemeVariant` in `landing-theme-variants.ts`:

```ts
export type CommerceCategoryId =
  | "organic-food-grocery"
  | "electronics-gadgets"
  | "fashion"
  | "garments";

export type LandingCategorySkin = {
  id: CommerceCategoryId;
  label: string;
  labelBn: string;
  /** Admin helper — emotional positioning (Bangladesh-native commerce). */
  mood: string;
  /** Small palette preview for gallery cards */
  swatches: readonly [string, string, string]; // e.g. primary, accent, surface
};

export type LandingTemplateCategorySkinPreset = {
  templateId: typeof R1_R2_R3_TEMPLATE_IDS[number];
  categoryId: CommerceCategoryId;
  theme: Pick<LandingTheme, "primary" | "accent" | "bgStyle" | "fontDisplay"> &
    Partial<Pick<LandingTheme, "defaultLocale">>;
  surfaces?: LandingThemeSurfacePack;
  /** Optional — drives centralized CTA/surface behavior later */
  commerceTone?: "fresh" | "precision" | "editorial" | "urgent";
};
```

**Registry:** flat array `ALL_CATEGORY_SKIN_PRESETS` + indexes:

- `byTemplateAndCategory(templateId, categoryId)`
- `listCategoriesForTemplate(templateId)` for API/UI

**Stable id for persistence:** Either store `commerceCategorySkin` only and resolve with `templateId` from the page row, or store composite `themeVariant` strings like `mfc-organic-food` — **prefer explicit `commerceCategorySkin`** for clearer analytics and admin copy.

---

## 4. Preview switching behavior

### Client state (admin)

- **`templateId`** — selected template (locks R1/R2/R3).
- **`commerceCategorySkin`** — selected category row for that template.
- **`theme`** — derived synchronously in React via `mergeTemplateThemeWithCategorySkin(baseTheme, templateId, commerceCategorySkin)` (mirror of `mergeTemplateThemeWithVariant`).

### Instant preview

On change of category skin:

1. Recompute `theme` object (in-memory).
2. Pass to `LandingPageView` / preview iframe root style via existing `landingThemeStyle(theme)`.
3. **Do not** refetch blocks from API — only theme payload changes.

### Invalid combinations

If user switches template and current `commerceCategorySkin` is unsupported (should not happen if lists are per-template), fall back to **default category** for that template (documented order: e.g. organic-food first for grocery-heavy BD positioning, or first row in registry).

---

## 5. Template + skin composition logic

### Pure function (server + client shared)

```text
resolveLandingTheme({
  templateTheme: LandingTheme,      // from catalog copy at page creation
  templateId: string,
  commerceCategorySkin?: string,
  legacyThemeVariant?: string,
}) → LandingTheme
```

**Algorithm:**

1. Start from `parseTheme(templateTheme)` / page theme.
2. If `commerceCategorySkin` resolves to a preset for `templateId` → merge preset `theme`, set `commerceCategorySkin` on result, **clear or ignore conflicting legacy variant** (policy choice).
3. Else if `legacyThemeVariant` valid for template → `mergeTemplateThemeWithVariant` (current code path).
4. Return merged theme; `landingThemeStyle` unchanged downstream.

**Keys:** Single source of truth in `src/lib/` so **API**, **LandingPageEditor**, and **NewLandingPageForm** stay aligned.

---

## 6. Runtime rendering strategy

| Stage | Behavior |
|-------|----------|
| **Public landing page** | Read `LandingPage.theme` JSON + `templateId` from DB → `resolveLandingTheme` → `landingThemeStyle(theme)` on shell (`LandingPageView`). |
| **SSR / edge** | Same — theme is data, no DB join for skins (registry is code). |
| **Caching** | Page HTML varies by theme JSON; category skin is just more fields in that JSON. |

**No duplicate renderers:** Bespoke template components keep importing `var(--lp-*)` only; category skin never branches layout code.

---

## 7. Preview card behavior

### Template gallery (`GET /api/landing-templates`)

Extend **`LandingTemplateSummary`** (non-breaking optional fields):

- `commerceCategorySkins: { id, label, labelBn, mood, swatches }[]` — list valid for this template’s R1/R2/R3 family.
- Default preview: **`template.theme`** merged with **default category skin** for that template (or explicit `defaultCommerceCategorySkin` on catalog entry).

### Cards

- Show **layout** thumbnail (`previewImage`) unchanged.
- Show **swatch strip** for **currently selected** category in gallery detail; optional carousel of 4 category dots on hover for discoverability.

---

## 8. Admin UX flow

### Recommended sequence (matches your spec)

1. **Choose template** (R1 / R2 / R3 via gallery — same as today).
2. **Choose category skin** — second step or right-hand rail: chips or radio list with Bangla labels (`labelBn`), mood line, 3 swatches.
3. **Live preview** updates instantly (theme state only).
4. Save → persists `commerceCategorySkin` + merged colors in `LandingPage.theme` (and `templateId` on page).

### Settings tab parity

- **Brand palette** section becomes **Category skin** for R1/R2/R3 templates; legacy **theme variant** radios migrate to category labels or sit behind “Classic palettes” for migration.

### Guardrails

- No color pickers for tenants on default plans — **curated list only**.
- Premium tiers could later allow **approved** primaries from an extended catalog — still not arbitrary hex.

---

## 9. Theme persistence logic

### Database

- `LandingPage.theme` JSON gains `commerceCategorySkin` (optional string).
- `LandingPage.templateId` unchanged.

### API

- **`POST/PATCH /api/landing-pages`**: Accept `commerceCategorySkin`; validate against registry for page’s `templateId`; merge server-side so tampering cannot inject random colors.
- **Responses:** Return resolved theme or echo stored fields — document whether resolved hex values are expanded on write or only at render.

### Migration

- Existing pages: no `commerceCategorySkin` → rely on `themeVariant` or raw `primary`/`accent`.
- Script or lazy migration: map old `themeVariant` → closest `commerceCategorySkin` for analytics consistency.

### `ThemePresetStrip`

- When applying another template’s theme, apply **default category skin** for that template unless user explicitly copies skin id.

---

## 10. Production implementation strategy

### Phase A — Registry + resolution (no UI)

1. Add `CommerceCategoryId` + `ALL_TEMPLATE_CATEGORY_SKIN_PRESETS` in `landing-theme-variants.ts` (or `landing-category-skins.ts`).
2. Implement `resolveLandingTheme` / `mergeTemplateThemeWithCategorySkin`.
3. Extend `parseTheme` for `commerceCategorySkin` slug validation.
4. Wire `landingThemeStyle` inputs if surface packs attach via category preset (reuse variant resolution path).

### Phase B — API + types

1. Extend landing-templates API summaries with `commerceCategorySkins` array.
2. PATCH validation for category skin id.

### Phase C — Admin UI

1. **NewLandingPageForm:** template picker → category skin picker → preview uses resolver.
2. **LandingPageEditor:** same strip under Settings; instant preview.

### Phase D — Cleanup

1. Deprecate mood-only variant IDs or alias them to category skins.
2. Documentation + LLM prompts in `THEME_SYSTEM_BLUEPRINT.md` appendix.

### QA checklist

- [ ] Switching category does not change block order or ids.
- [ ] Mobile contrast: `--lp-text` / muted on surfaces for each skin (Bangla body copy).
- [ ] Checkout CTA still resolves safely (`--lp-order-cta-*`).
- [ ] Legacy pages without new field unchanged.

---

## Summary

| Concept | Location |
|---------|----------|
| Layout / R1·R2·R3 | `templateId` + bespoke renderer |
| Category atmosphere | Curated `(templateId, commerceCategorySkin)` presets |
| Tokens | Existing `LandingTheme` + surface packs → `--lp-*` |
| Preview | Recompute theme locally; no layout refetch |
| SaaS discipline | Registry in code, validated API, no duplicate templates |

This yields **adaptive commerce design** without duplicating templates or opening uncontrolled color chaos.
