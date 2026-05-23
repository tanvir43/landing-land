# BD Flash Sale Conversion Pro — Premium flagship implementation

**Template id:** `bd-flash-sale-conversion-pro`  
**Namespace:** FSP (`Fsp*` components, `fsp-*` tokens)  
**Product plan:** Premium  
**Tier:** `premium` (unlock gate)  
**Category:** `store-campaign`  
**Renderer:** `BdFlashSaleConversionProRenderer`  
**Path:** `src/components/landing-builder/templates/bd-flash-sale-conversion-pro/`

## Emotional scroll arc

**STOP → BELIEVE THE DEAL → COMPARE SAVINGS → PICK A PACK → EMOTIONAL YES → SOCIAL PROOF → FOMO → ORDER → LAST PUSH**

The visitor should feel: *এই অফারটা এখনই নিতে হবে · ডিল মিস করা যাবে না · এখন অর্ডার দিলে লাভ*

This is **high-conversion sales pressure UI**, not calm browsing.

---

## 1. Visual identity

| Layer | Spec |
|-------|------|
| **Mood** | Fast · urgent · high-energy · scroll-stopping · mobile-first · ad-traffic optimized |
| **Surfaces** | Deep charcoal `#111827`, ink `#0F172A`, alternated with ignite red / solar orange-yellow bands |
| **Energy** | `#EF4444` (CTA + urgency), `#F97316` (secondary commerce), `#FACC15` (offer ink + ribbons) |
| **Typography** | `font-display`, extrabold/black weights, `tabular-nums` on all prices, `clamp()` display pricing |
| **Motion cues** | Diagonal repeating stripes, `-3deg` tilt discount badges, radial ember/arena glows, framer-motion on hero + sticky rail |
| **Anti-patterns** | Grey SaaS palettes, muted enterprise surfaces, luxury editorial whitespace, centered Shopify hero, thin editorial type |

**Theme seed** (catalog): `primary: #EF4444`, `accent: #F97316`, `bgStyle: light`, `defaultLocale: bn`, `fontDisplay: sans`.  
FSP **overrides** global `--lp-*` with local hex in `fsp-layout.ts` + `FspSectionShell` so the voice cannot bleed into other templates.

---

## 2. Composition system (dynamic / asymmetric)

| Technique | Implementation |
|-----------|----------------|
| **Offset hero** | Product visual first on mobile (FB ad continuation); price stack below; floating discount badge over image |
| **Layered cards** | `fspCard` / `fspCardFeatured` / `fspCardDark` with dual shadows; featured pack scales + yellow border |
| **Diagonal rhythm** | `fspDiagonalStripe` / `fspDiagonalStripeThin` between hero → compare and topbar seal |
| **Surface compression** | `fspSectionYTight` on micro bands; `fspSectionYBreath` only on conversion peaks (checkout, reviews) |
| **Asymmetric rail** | Horizontal swipe with `fspRailCardW` peek (82vw) — next card visible = swipe affordance |
| **Floating urgency** | Tilt badge on hero; stock pulse in `FspStockUrgency`; countdown in topbar + sticky rail |

**NOT** flat equal-height section stacks. Tone alternation drives visual expansion/compression.

---

## 3. Urgency architecture

| Mechanism | Location | Behavior |
|-----------|----------|----------|
| **Session-stable countdown** | `fspResolveCampaignEnd()` in `fsp-utils.ts` | ~6h35m ahead, stored in `sessionStorage` key `__fsp_campaign_end_v1`; min 1 min remain |
| **Topbar marquee** | `FspTopbar` | Ignite ribbon + ink band: countdown · trust pills · hotline `tel:` |
| **Hero deal panel** | `fdfDealPanel` on hero block | eyebrow (%), title (price), compareLine (MRP), footer (trust micro) — no schema change |
| **Offer compare math** | `FspOfferCompare` | `fspParsePriceNumber` + `fspSavingsLine` → savings ribbon |
| **Stock urgency** | `FspStockUrgency` | Ignite tone; metrics from block items; CTA to checkout |
| **Sticky rail countdown** | `FspStickyCtaRail` | Re-syncs same `fspResolveCampaignEnd`; shows after 28% scroll |
| **Last push** | `FspLastPushCta` | Inkwell band; WhatsApp + order dual CTA |

---

## 4. Renderer architecture

```
LandingPageView
  └─ landingThemeStyle(theme, templateId)  // --lp-* on shell
  └─ getBespokeRenderer("bd-flash-sale-conversion-pro")
       └─ BdFlashSaleConversionProRenderer
            ├─ blocks.map → route by block.type + block.sourceKey
            ├─ wrapLpScrollAnchor → #lp-{sourceKey}
            ├─ BlockHighlightWrap (editor)
            ├─ renderGenericBlock fallback (tenant-added blocks)
            └─ FspStickyCtaRail (if checkout block present)
```

**Registration:** `src/components/landing-builder/templates/registry.ts`  
**Catalog:** `src/lib/landing-templates/catalog/bd-flash-sale-conversion-pro.ts`  
**Registry index:** `src/lib/landing-templates/index.ts` (new templates at top)  
**Plan gate:** `product-plan.ts` → `"bd-flash-sale-conversion-pro": "premium"`

---

## 5. Flash-sale section system

| Order | `sourceKey` | `type` | Component | Shell tone |
|------:|-------------|--------|-----------|------------|
| 1 | `flash-topbar` | `logo-strip` | `FspTopbar` | bleed (ignite + inkwell) |
| 2 | `hero` | `hero` | `FspHero` | custom ember (no shell) |
| 3 | `offer-compare` | `metrics` | `FspOfferCompare` | `arena` |
| 4 | `product-rail` | `package-grid` | `FspProductRail` | `canvas` |
| 5 | `why-buying` | `feature-grid` | `FspWhyBuying` | `ember` |
| 6 | `customer-reviews` | `testimonials` | `FspReviewsWall` | `paper` |
| 7 | `stock-urgency` | `metrics` | `FspStockUrgency` | `ignite` |
| 8 | `checkout` | `checkout` | `FspOrderTerminal` | `arena` |
| 9 | `last-push` | `cta` | `FspLastPushCta` | `inkwell` |
| — | — | — | `FspStickyCtaRail` | fixed mobile |

**Stable `sourceKey` values are required** for EN↔BN translate pairing (`POST` translate endpoint).

---

## 6. Mobile conversion system

| Rule | Implementation |
|------|----------------|
| **Product-first hero** | Image column before copy on `< md` |
| **56px CTAs** | `fspCtaPrimary` / `fspCtaOrder` `min-h-[56px]` |
| **Compressed pacing** | Default `fspSectionY` = `py-10 sm:py-14` |
| **CTA repetition** | Hero → compare → rail cards → stock → terminal → sticky |
| **Thumb gutter** | `fspGutter` = `px-4 sm:px-6` |
| **Checkout pad** | `fspCheckoutBottomMobile` + `stickyMobileFooterPad` in `LandingPageView` |
| **Preview** | `previewViewport === "mobile"` forces compact layout + sticky visible |

---

## 7. Sticky CTA rail behavior

**File:** `FspStickyCtaRail.tsx`

| Rule | Value |
|------|-------|
| Visibility | `md:hidden`; after `scrollY > innerHeight * 0.28` |
| Preview mobile | Always visible when `previewViewport === "mobile"` |
| Layout | Row 1: countdown + % pill · Row 2: product name + price + red ORDER |
| Checkout hide | Intersection with `#checkout-{id}` (document in component if present) |
| Animation | framer-motion slide-up; respects `useReducedMotion` |
| Footer clearance | `LandingPageView` `stickyMobileFooterPad` includes this template id |

---

## 8. Premium color token system

### Global (page shell — inherited)

From `landing-theme.ts`: `--lp-primary`, `--lp-accent`, `--lp-conversion-cta-*`, `--lp-leading-bn`, etc.

### FSP-local (authoritative for bespoke UI)

| Token | Hex / class | Use |
|-------|-------------|-----|
| Ink | `#0F172A` | Topbar band, arena checkout frame |
| Ember | `#111827` | Hero, why-buying, sticky rail |
| Ignite gradient | `#DC2626 → #EF4444 → #F97316` | Topbar ribbon, stock urgency |
| Solar gradient | `#F97316 → #FACC15` | Optional energy bands |
| CTA red | `#EF4444` / hover `#DC2626` | Primary order actions |
| CTA orange | `#F97316` | Secondary order in cards |
| Offer yellow | `#FACC15` | Badges, savings ink, rail accent |
| Canvas | `#F8FAFC` | Product rail reading surface |
| Paper | `#FFFFFF` | Reviews wall |

All exported as Tailwind arbitrary values in `fsp-layout.ts` — **do not** move to shared `--lp-*` without a deliberate cross-template decision.

---

## 9. Image handling strategy

**Slots** in `src/lib/landing-media-slots.ts`:

| Slot id | Aspect | Use |
|---------|--------|-----|
| `fsp.hero.product` | 4∶5 | Hero spotlight; yellow border + red radial frame |
| `fsp.hero.spotlight` | 1∶1 | Offer-compare optional product tile |
| `fsp.rail.card` | 4∶5 | Swipe rail card image |
| `fsp.proof.review` | 4∶3 | Messenger-style review photos |

**Component:** `LandingMediaSlot` with `slotId` prop in `FspHero`, `FspProductRail`, `FspReviewsWall`.

**Rules:**
- `defaultQuality` 85–90 for hero (crisp product on mobile data)
- `sizes` attribute tuned per slot for LCP on mobile (`100vw` hero)
- Dark frames so product pops on ember/ink surfaces
- Tenants replace via media manager; empty slot shows branded placeholder gradient

---

## 10. Tailwind implementation rules

1. **Namespace:** All layout tokens live in `fsp-layout.ts`; import as named exports — never duplicate long class strings in sections.
2. **Shell:** Wrap section content in `FspSectionShell` unless full-bleed (topbar, hero atmosphere).
3. **No shared premium bleed:** Do not reuse `Mfc*`, `Lbc*`, `Boce*` classes in FSP files.
4. **Pricing:** Always `font-display tabular-nums font-black` + `fspPriceHuge` / `fspPriceLarge`.
5. **CTAs:** One primary red per viewport region; orange/yellow for secondary emphasis inside cards.
6. **Motion:** `framer-motion` only on hero entrance + sticky rail; avoid layout-thrashing animations on scroll.
7. **Accessibility:** Countdown segments are text (not canvas); CTAs are `<a href="#checkout-…">` or shared checkout form.
8. **Reduced motion:** Gate animations with `useReducedMotion()`.

---

## 11. Production component structure

```
bd-flash-sale-conversion-pro/
├── BdFlashSaleConversionProRenderer.tsx   # sourceKey router + sticky mount
├── fsp-layout.ts                          # tokens (LOCAL)
├── fsp-utils.ts                           # locale, parse, countdown, anchors
├── FspSectionShell.tsx                    # tone alternation
├── FspTopbar.tsx
├── FspHero.tsx
├── FspOfferCompare.tsx
├── FspProductRail.tsx
├── FspWhyBuying.tsx
├── FspReviewsWall.tsx
├── FspStockUrgency.tsx
├── FspOrderTerminal.tsx                   # wraps shared checkout
├── FspLastPushCta.tsx
└── FspStickyCtaRail.tsx
```

**Catalog:** `src/lib/landing-templates/catalog/bd-flash-sale-conversion-pro.ts`  
**Preview:** `public/templates/bd-flash-sale-conversion-pro.svg`

---

## 12. Implementation roadmap

### Shipped (baseline)

- [x] Catalog BN + EN blocks with stable `sourceKey`
- [x] Bespoke renderer + registry
- [x] All 9 sections + sticky rail
- [x] `fsp-layout.ts` token system
- [x] Media slots `fsp.*`
- [x] `stickyMobileFooterPad` wiring
- [x] Premium plan gate
- [x] Gallery preview SVG

### Phase 2 — tenant customization

- [ ] Editor field hints per `sourceKey` (hero `fdfDealPanel`, rail body convention)
- [ ] Block inspector preview thumbnails per FSP section
- [ ] Optional `commerceCategorySkin` vertical presets (gadgets vs beauty tool copy defaults)

### Phase 3 — conversion instrumentation

- [ ] Sticky rail impression + CTA click events
- [ ] Countdown visibility analytics
- [ ] A/B: 28% vs 35% sticky reveal threshold

### Phase 4 — performance

- [ ] LCP audit on `fsp.hero.product` with real tenant images
- [ ] Prefetch checkout chunk on hero CTA hover (mobile: first tap)

### Clone checklist (new variant id)

1. Copy `catalog/<new-id>.ts` + `templates/<new-id>/` with new prefix (avoid `Fsp*` collision)
2. Register in `index.ts`, `product-plan.ts`, `registry.ts`
3. Add `public/templates/<new-id>.svg`
4. Add media slots if frame geometry changes
5. Add to `stickyMobileFooterPad` if sticky rail retained
6. **Never** change existing `sourceKey` strings on live template id

---

## Anti-patterns (do not regress)

- Centered calm hero with small product thumb
- Equal-weight 3-column feature grid (why-buying uses emotional trigger cards)
- Pill-only CTAs without shadow depth
- Resetting countdown on every navigation
- Light grey SaaS topbar
- Removing diagonal stripe rhythm
- Sharing FSP tokens with `flash-deal-funnel` (Regular tier — different voice)

---

## QA checklist

- [ ] `getTemplateById("bd-flash-sale-conversion-pro")` resolves; premium lock for non-unlocked tenants
- [ ] EN ↔ BN translate pairs by `sourceKey` + `type`
- [ ] Hero CTA scrolls to `#checkout-{blockId}`
- [ ] Sticky rail appears on mobile after ~28% scroll; hidden on `md+`
- [ ] Footer not covered (`stickyMobileFooterPad`)
- [ ] Countdown stable across in-page navigation (sessionStorage)
- [ ] Rail swipe works; featured pack (🔥 title) gets `fspCardFeatured`
- [ ] Checkout/cart shared with platform `CheckoutBlock` internals in `FspOrderTerminal`
- [ ] `previewViewport=mobile` in builder shows sticky rail immediately

---

## Differentiation vs other templates

| Template | Plan | Voice |
|----------|------|-------|
| `flash-deal-funnel` | Regular | Promo/bundle flash — lighter, less BD pressure |
| `minimal-fast-commerce` | Regular | Fast impulse — less dark contrast drama |
| `bd-organic-commerce-elite` | Premium | Organic/food — green/mango, calmer trust |
| `luxury-brand-commerce` | Premium | Editorial luxury — anti-urgency by design |
| **`bd-flash-sale-conversion-pro`** | **Premium** | **Maximum BD flash-sale pressure** |
