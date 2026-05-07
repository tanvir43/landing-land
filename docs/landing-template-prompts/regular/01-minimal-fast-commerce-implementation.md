# Minimal Fast Commerce — implementation architecture

This document specifies **how** to ship the template in Maslama’s existing landing stack. It assumes familiarity with `LandingTemplate`, bespoke renderers, and `sourceKey` dispatch (see `SpiceMarketRenderer` as the reference bespoke implementation).

**Suggested stable template id:** `minimal-fast-commerce`  
**Suggested gallery category:** `store-campaign` (campaign-style commerce; avoids `classic-gallery` where Minimal Mono / Neon live, so the preset reads as a distinct product line in the admin UI).

---

## 1. Complete layout structure

**Shell:** Keep the shared `LandingPageView` shell (announcement bar, theme CSS variables, footer). Do **not** add this template to `FULL_BLEED_BESPOKE_TEMPLATE_IDS` unless you intentionally replace top/footer chrome.

**Body:** One bespoke renderer owns **ordered dispatch** over `blocks` (same contract as `food-spice-market`). Visual rhythm is **short sections**, **alternating surfaces**, **horizontal scanning** on mobile — not a vertical stack of same-width cards.

```
┌─────────────────────────────────────────────┐
│ Announcement (shared shell)                 │
├─────────────────────────────────────────────┤
│ [A] CompactHero — asymmetric split / band   │  ← bespoke
│     (eyebrow + headline + price cue row)    │
├─────────────────────────────────────────────┤
│ [B] TrustRail — metrics/logos as pills      │  ← bespoke (metrics or logo-strip)
├─────────────────────────────────────────────┤
│ [C] ShowcaseRail — horizontal product strip  │  ← bespoke (package-grid)
├─────────────────────────────────────────────┤
│ [D] QuickBenefits — dense checklist band    │  ← bespoke (bullet-list)
├─────────────────────────────────────────────┤
│ [E] Optional: generic blocks (user-added)    │  ← renderGenericBlock
├─────────────────────────────────────────────┤
│ [F] CheckoutFocus — framed checkout section │  ← bespoke wrapper around checkout
├─────────────────────────────────────────────┤
│ [G] Optional CtaBand — last reassurance     │  ← bespoke (cta), or generic
├─────────────────────────────────────────────┤
│ StickyCommerceRail — fixed mobile rail      │  ← not in blocks[]; renderer-only
└─────────────────────────────────────────────┘
```

**Differentiation from existing templates**

| Template              | Pattern                                      |
|-----------------------|----------------------------------------------|
| `minimal-mono`        | Generic loop, stacked hero, feature **card** grid |
| `electronics-neon`    | Overlay hero, dark neon, generic sections    |
| `food-spice-market`   | Editorial serif, PromiseGrid, story strip    |
| **minimal-fast-commerce** | **Split/band hero**, **pill trust**, **horizontal showcase**, **checklist benefits**, **checkout frame**, **minimal motion** |

---

## 2. Section-by-section rendering behavior

| Order | Block type (data)   | `sourceKey`   | Renderer component        | Behavior |
|-------|---------------------|---------------|---------------------------|----------|
| 1     | `hero`              | `hero`        | `MfcHero`                 | Compact asymmetric layout; primary CTA scrolls to `#checkout-{id}` or first checkout anchor. |
| 2     | `metrics` **or** `logo-strip` | `trust` | `MfcTrustRail`    | Single horizontal row: pills/chips; logos small and monochrome; **no** multi-row grid. |
| 3     | `package-grid`      | `showcase`    | `MfcShowcaseRail`         | Snap-scroll horizontal rail of SKUs; emphasis on title + price row, not tall cards. |
| 4     | `bullet-list`       | `benefits`    | `MfcQuickBenefits`        | Tight rows with icon/check marks; **no** equal-height cards. |
| —     | *any*               | *other / none* | `renderGenericBlock`     | Preserves editor flexibility (extra FAQs, image-text, etc.). |
| n     | `checkout`          | `checkout`    | `MfcCheckoutSection`      | Wraps `CheckoutBlock` with bordered “order card” surface + heading slot from block. |
| n+1   | `cta`               | `cta`         | `MfcCtaBand`              | Slim full-width band; secondary reassurance only. |

**Composition rule:** Walk `blocks` in **array order** (like `SpiceMarketRenderer`). Dispatch bespoke only when `block.type` **and** `sourceKey` match the contract above; otherwise fall through to `renderGenericBlock` so reorder/add block keeps working.

**Anchors:** Replicate generic behavior — wrap bespoke sections in `<section id={…} className="scroll-mt-24 sm:scroll-mt-28">` using `lp-{sourceKey}` for any block that should participate in `section-nav` (mirror `GenericBlockList.wrapLpScrollAnchor` logic). Checkout keeps `#checkout-{checkoutAnchorId}` from existing checkout components.

---

## 3. Hero variant architecture

No new DB schema: variants are **data-driven** off existing `hero` fields.

| Variant              | Conditions                                              | Layout behavior |
|---------------------|----------------------------------------------------------|-----------------|
| `band-photo`        | `bannerUrl` present                                      | **Top:** thin full-width image band (fixed aspect ~21:9 or h-28–36). **Below:** single column text left-aligned; eyebrow + heading + sub in tight stack; CTA as full-width button on **sm only**, inline row on `md+`. |
| `split-product`     | `bannerUrl` + optional `imageSectionEnabled`             | **Side-by-side on md+:** narrow image column (40%), copy (60%). **Mobile:** stack band-photo style but image height smaller for velocity. |
| `text-only`         | No `bannerUrl`                                           | Dense typographic block with subtle **surface tint** only (no big empty hero). |

**Implementation:** One component `MfcHero` with internal variant detection from `block` props. Use `hero.layout === "stacked"` in presets to avoid legacy overlay-centered feel; bespoke renderer **ignores** generic `HeroBlock` for this template so hero never renders as “centered headline + button”.

**Preset recommendation:** `layout: "stacked"`, `overlay: "light"` if banner exists (bespoke draws its own overlay policy).

---

## 4. CTA rail behavior (“mobile CTA rail”)

**Component:** `StickyCommerceRail` (new), modeled on `StickyOrderBar` (`spice-market/StickyOrderBar.tsx`: scroll threshold, `md:hidden`, safe-area padding, framer-motion optional).

**Differences from Spice sticky bar (intentional uniqueness):**

- **Earlier appearance:** e.g. `scrollY > innerHeight * 0.35` so impulse buyers see the rail faster.
- **Layout:** full-width **pill bar** with quantity/product summary omitted unless you later thread cart — default = price + primary label + chevron.
- **Dual action (optional):** primary “Order” + secondary text link “Details” scrolling to `#lp-showcase`.

**Desktop:** Hidden (`md:hidden`); desktop users rely on in-flow CTAs and checkout section.

---

## 5. Mobile-first interaction logic

- **Touch targets:** minimum `44px` height on rail CTA; showcase cards min-height readable but not tall (`py-2` / compact).
- **Horizontal showcase:** `overflow-x-auto` + `snap-x snap-mandatory` + `snap-start` per item; hide scrollbar or style subtly (`scrollbar-hide` utility if present).
- **Sticky rail:** `pointer-events-none` wrapper + `pointer-events-auto` on inner controls (same pattern as Spice).
- **Reduced motion:** gate rail enter/exit animations with `useReducedMotion()` like `StickyOrderBar`.
- **Preview:** Respect `previewViewport` from `BespokeRendererProps` when testing rail visibility (optional: force rail visible in mobile preview).

---

## 6. Tailwind spacing system (template-local)

Use a **tight vertical scale** distinct from generic blocks’ generous `py-16`:

| Token usage (conceptual) | Classes (indicative) |
|--------------------------|----------------------|
| Section shell            | `py-6 sm:py-8` (not `py-16`) |
| Inner gutters            | `px-4 sm:px-6 max-w-2xl mx-auto` for text bands; showcase breaks max-width with `px-3` edge bleed |
| Inter-block gap inside section | `gap-2` / `gap-3` |
| Hero                     | `pt-4 pb-6` after announcement offset |

Namespace surfaces with a wrapper class e.g. `mfc-section` on outer `<section>` and define spacing only there so you **don’t** reuse the same `py-*` as `FeatureGridBlock`.

---

## 7. Background alternation strategy

Implement **in bespoke wrappers only** (no `LandingTheme` schema change):

- Maintain `sectionIndex` while iterating renderable **surface sections** (hero, trust, showcase, benefits, checkout, cta — skip generic-only inserts unless you treat them as neutral).
- Map `index % 3` to:

  | Mod | Surface |
  |-----|---------|
  | 0   | `bg-[var(--lp-surface)]` |
  | 1   | `bg-[var(--lp-bg)]` subtle contrast |
  | 2   | `border-y border-[var(--lp-border)] bg-[var(--lp-surface)]/80` |

Add **one** distinctive primitive: a **hairline top rule** or **inset card shadow** (`shadow-sm`) on checkout only — avoids “same bg everywhere” without gradients.

---

## 8. Variant naming strategy (`sourceKey` contract)

Stable keys (must match bilingual template presets for translate pairing):

| sourceKey   | Role |
|-------------|------|
| `hero`      | Compact hero |
| `trust`     | Trust highlights |
| `showcase`  | Product showcase rail |
| `benefits`  | Quick benefits |
| `checkout`  | Checkout-focused section |
| `cta`       | Final slim CTA (optional) |

Do **not** overload `features` for this template — that key implies generic/feature-grid mental model and collides with Minimal Mono–style naming.

---

## 9. Renderer component structure

```
src/components/landing-builder/templates/minimal-fast-commerce/
  MinimalFastCommerceRenderer.tsx   # dispatch loop + BlockHighlightWrap + StickyCommerceRail
  MfcHero.tsx
  MfcTrustRail.tsx                  # branches: block.type metrics | logo-strip
  MfcShowcaseRail.tsx               # expects package-grid + sourceKey showcase
  MfcQuickBenefits.tsx              # bullet-list + sourceKey benefits
  MfcCheckoutSection.tsx            # shells CheckoutBlock from GenericBlockList internals OR composes CheckoutBlock
  MfcCtaBand.tsx
  StickyCommerceRail.tsx
  mfc-section-shell.tsx             # optional: alternation + anchor id
```

**`MinimalFastCommerceRenderer` responsibilities:**

1. Build `GenericBlockContext` (same as `SpiceMarketRenderer`).
2. `locale = pageLocaleProp ?? theme.defaultLocale ?? "en"`.
3. For each block: switch `(type, sourceKey)` → bespoke component; else `renderGenericBlock(block, ctx)`.
4. Wrap each output in `BlockHighlightWrap` (`block.id`, `block.type`, `highlight`).
5. Append `<StickyCommerceRail … />` after the loop.

---

## 10. Bespoke vs generic

| Always bespoke for this family | Typically generic fallback |
|---------------------------------|----------------------------|
| `hero` + `hero` | `faq`, `testimonials`, `image-text`, `comparison`, `integrations`, user-added blocks |
| `metrics`/`logo-strip` + `trust` | Extra `bullet-list` without `benefits` key |
| `package-grid` + `showcase` | |
| `bullet-list` + `benefits` | |
| `checkout` + `checkout` (styled shell) | |
| `cta` + `cta` | Unguarded `cta` → generic `CtaBlock` |

**Checkout:** Prefer importing and composing existing `CheckoutBlock` from `./blocks/CheckoutBlock` inside `MfcCheckoutSection` so cart state and `#checkout-{id}` behavior stay identical — duplicate as little logic as possible.

---

## 11. Recommended animation behavior

- **Rail:** slide-up 200–300ms ease-out; honor reduced motion (instant or opacity only).
- **Section enter:** optional `motion.section` with **opacity + 8px translate** once per viewport entry — **only** on showcase/benefits, not every section (avoids noisy storytelling).
- **No** auto-playing gradients; **no** parallax.

---

## 12. Exact implementation roadmap

**Phase A — Registry & catalog**

1. Add `src/lib/landing-templates/catalog/minimal-fast-commerce.ts`:
   - `id: "minimal-fast-commerce"`, `tier` per product (e.g. `free` until Regular gating is wired), `category: "store-campaign"`.
   - `theme`: light neutral minimal palette (e.g. `primary` charcoal, `accent` muted blue-teal, `bgStyle: "light"`, `fontDisplay: "sans"`).
   - `blocksByLocale.en` / `.bn`: ordered blocks with `sourceKey`s above; include `checkout` (inline layout).
2. Import template in `src/lib/landing-templates/index.ts` and append to `ALL_TEMPLATES`.
3. Add `/public/templates/minimal-fast-commerce.svg` thumbnail.

**Phase B — Bespoke renderer**

4. Implement folder `minimal-fast-commerce/` and `MinimalFastCommerceRenderer`.
5. Register in `src/components/landing-builder/templates/registry.ts` → `bespokeRenderers["minimal-fast-commerce"]`.

**Phase C — Visual pass**

6. Implement `MfcHero` variants; validate mobile snap rail + sticky rail z-index (`z-40` vs modals).
7. Run admin preview + public page: section-nav links to `#lp-trust`, `#lp-showcase`, etc.

**Phase D — Access control**

8. If Regular plan should gate this template: extend platform `templateAccessPlan` JSON (via admin site settings) to reference `minimal-fast-commerce` under `plans.regular` — uses existing `resolveTemplateAccess` in `src/lib/template-access-plan.ts`.

---

## 13. File structure (repository paths)

| Path | Action |
|------|--------|
| `src/lib/landing-templates/catalog/minimal-fast-commerce.ts` | New catalog entry |
| `src/lib/landing-templates/index.ts` | Import + register in `ALL_TEMPLATES` |
| `src/components/landing-builder/templates/minimal-fast-commerce/*.tsx` | Bespoke UI |
| `src/components/landing-builder/templates/registry.ts` | Register renderer |
| `public/templates/minimal-fast-commerce.svg` | Preview asset |
| `src/lib/template-access-plan.ts` | No code change unless validating new template id in tests |

---

## 14. Reusable variant opportunities

- **Sticky rail:** Extract shared hook `useStickyReveal(thresholdRatio)` used by Spice + MFC to avoid duplicate scroll listeners.
- **Horizontal rail:** If another template needs SKU strip, extract `HorizontalSnapRail` presentational wrapper from `MfcShowcaseRail`.
- **Section shell:** `mfc-section-shell.tsx` can accept `toneIndex` for alternation — reusable for future “fast commerce” siblings under Regular plan.

---

## Appendix — wiring checklist

- [ ] `getBespokeRenderer("minimal-fast-commerce")` returns component.
- [ ] `cloneTemplateBlocks` includes checkout or relies on default append in `cloneTemplateBlocks` (`default-checkout` injection).
- [ ] All preset blocks use stable `sourceKey`s for translate endpoint pairing.
- [ ] No reliance on new `LandingTheme` fields unless you later extend `parseTheme` (optional future: `density: "compact"`).

This completes the implementation-facing architecture for **Minimal Fast Commerce** without duplicating the original design brief.
