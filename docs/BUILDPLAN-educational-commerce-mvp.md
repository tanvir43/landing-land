# Phase 1 — Educational Commerce MVP Implementation Sequence

**MVP constraints:** No new DB tables. Content lives in `LandingPage.blocks`, skin in `LandingPage.theme`, images in `Product.images[]`, upsell rules in existing `ProductUpsell`, line items in `Order.items` JSON.

**Out of scope for MVP:** Reviews, learning outcomes, author, audiences, final CTA band, 5 extra skins, thank-you page, analytics, Author/ProductReview/ProductFaq/ProductImage tables.

---

## Step 1 — Kids Book skin registry

**Objective:** Add a code-only educational skin resolver for `kids-book` and wire it into the existing theme pipeline (`parseTheme` → `landingThemeStyle`).

**Files to modify:**
- `src/lib/educational-theme/types.ts` (new)
- `src/lib/educational-theme/skins/kids-book.ts` (new)
- `src/lib/educational-theme/index.ts` (new)
- `src/lib/landing-blocks.ts` — add optional `educationalSkin` to `LandingTheme` + `parseTheme()`
- `src/lib/landing-theme.ts` — resolve skin when `templateId === 'educational-book-commerce'`

**Dependencies:** None

**Acceptance criteria:**
- `parseTheme({ educationalSkin: 'kids-book' })` returns a valid theme object
- `landingThemeStyle(theme, 'educational-book-commerce')` outputs Kids Book accent/surface tokens as `--lp-*` CSS variables
- Unknown `educationalSkin` values fall back safely without breaking existing templates

---

## Step 2 — Template catalog entry + default blocks

**Objective:** Register `educational-book-commerce` with BN-default `blocks` for hero, benefits, book-preview copy, FAQ, and checkout; set default `theme.educationalSkin: 'kids-book'`.

**Files to modify:**
- `src/lib/landing-templates/catalog/educational-book-commerce.ts` (new)
- `src/lib/landing-templates/index.ts` — append to `ALL_TEMPLATES`
- `src/lib/landing-templates/product-plan.ts` — map template to admin plan row
- `src/lib/landing-templates/types.ts` — add category if needed (e.g. `bd-educational`)
- `public/templates/educational-book-commerce.svg` (new preview asset)

**Dependencies:** Step 1

**Acceptance criteria:**
- `getTemplateById('educational-book-commerce')` returns template with fixed `sourceKey`s: `hero`, `benefits`, `book-preview`, `faq`, `checkout`
- Default locale is `bn`
- Default theme includes `educationalSkin: 'kids-book'`
- FAQ block uses existing `faq` block type with 2–3 seeded Q&A items

---

## Step 3 — Extend `OrderLineItem` for upsells (JSON only)

**Objective:** Extend the order line item type to support `itemType: 'main' | 'upsell'` and optional `upsellRuleId` — no Prisma migration.

**Files to modify:**
- `src/lib/types.ts`
- `src/lib/serialize.ts` — pass through new fields on read

**Dependencies:** None

**Acceptance criteria:**
- `OrderLineItem` type includes optional `itemType` and `upsellRuleId`
- Existing orders without these fields still deserialize correctly
- No schema changes

---

## Step 4 — Upsell pricing service (server)

**Objective:** Compute authoritative upsell unit prices from existing `ProductUpsell` rules (`none`, `fixed`, `percent`).

**Files to modify:**
- `src/lib/upsell-pricing.server.ts` (new)

**Dependencies:** None (uses existing `ProductUpsell` model)

**Acceptance criteria:**
- Given a `ProductUpsell` row + upsell product price, returns correct offer price for each discount type
- Inactive rules, inactive products, and zero stock are excluded
- Pure functions; no client imports

---

## Step 5 — Upsell admin API (minimal CRUD)

**Objective:** Allow tenant admins to create/list/update/delete upsell rules for a main product.

**Files to modify:**
- `src/app/api/products/[id]/upsells/route.ts` (new) — GET, POST
- `src/app/api/products/[id]/upsells/[upsellId]/route.ts` (new) — PATCH, DELETE

**Dependencies:** Step 4

**Acceptance criteria:**
- All queries scoped by `tenantId`
- POST validates: same tenant, distinct products, max 6 rules per main product, no self-upsell
- Returns upsell rules ordered by `priority`
- Inactive or out-of-stock upsell products can be saved but flagged in response

---

## Step 6 — Public upsell offers API

**Objective:** Expose active upsell offers + computed prices for the published checkout band.

**Files to modify:**
- `src/app/api/public/upsells/[productId]/route.ts` (new)

**Dependencies:** Step 4

**Acceptance criteria:**
- `GET` returns only `isActive` rules where upsell product is active and in stock
- Response includes: upsell product id/name/images, `benefitBn`, `discountType`, display price, original price, `defaultSelected`, `displayType`, `priority`
- No auth required; tenant resolved from product/landing context
- Returns empty array when no rules exist

---

## Step 7 — Extend order POST for upsell line items

**Objective:** Allow orders from educational landings to include main product + upsell products; server re-prices all lines; preserve current behavior for all other templates.

**Files to modify:**
- `src/app/api/orders/route.ts`

**Dependencies:** Steps 3, 4, 6

**Acceptance criteria:**
- When `landingPageId` points to `templateId === 'educational-book-commerce'`, order accepts multiple line items
- Main line must match landing `productId`; upsell lines validated against `ProductUpsell` rules
- Server computes `unitPrice`; client prices are ignored
- `Order.items` JSON stores `itemType` and `upsellRuleId` on upsell lines
- Non-educational landings behave exactly as today (single main product only)
- Stock check blocks order when insufficient stock (use existing `Product.stock`)

---

## Step 8 — Register renderer shell + media slots

**Objective:** Scaffold the bespoke renderer and register it; add `ebc.*` media slot definitions for hero cover and preview images.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EducationalBookCommerceRenderer.tsx` (new)
- `src/components/landing-builder/templates/educational-book-commerce/EbcSectionShell.tsx` (new)
- `src/components/landing-builder/templates/educational-book-commerce/ebc-utils.ts` (new)
- `src/components/landing-builder/templates/registry.ts`
- `src/lib/landing-media-slots.ts`

**Dependencies:** Step 2

**Acceptance criteria:**
- `getBespokeRenderer('educational-book-commerce')` returns the renderer
- Renderer maps blocks by `sourceKey` (stub/placeholder sections OK at this step)
- `LandingPageView` renders the template without errors in admin preview
- Media slots defined for cover (3:4) and preview carousel frames

---

## Step 9 — Hero section (S1)

**Objective:** Build hero: cover from `Product.images[0]`, title, short desc from block, discount badge, price, CTA scroll to order form, trust badges from block config.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcHero.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — wire `sourceKey: hero`

**Dependencies:** Step 8

**Acceptance criteria:**
- Cover falls back gracefully when `images` is empty
- Shows strikethrough `price` + offer `discountPrice` when set
- Discount % badge renders in BN when discount exists
- Primary CTA scrolls to `#checkout-{anchorId}`
- Trust badges (COD, fast delivery, original) render from block data
- Uses `--lp-*` tokens only; mobile-first at 375px

---

## Step 10 — Benefits section (S2)

**Objective:** Render 3–6 benefit cards from the `benefits` block (`feature-grid` type).

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcBenefits.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — wire `sourceKey: benefits`

**Dependencies:** Step 8

**Acceptance criteria:**
- Reads icon/title/description from block items
- Section heading renders when set in block
- Responsive grid: 1 col mobile, 2–3 cols desktop
- Editable via existing block editor (no new admin UI required for MVP)

---

## Step 11 — Book preview section (S3)

**Objective:** Horizontal swipe carousel from `Product.images.slice(1)` (fallback: all images if only one exists); tap opens simple lightbox.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcBookPreview.tsx` (new)
- `src/components/landing/BookPreviewLightbox.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — wire `sourceKey: book-preview`

**Dependencies:** Step 8

**Acceptance criteria:**
- Shows ≥1 preview image when product has images
- Mobile: horizontal scroll-snap swipe works without a carousel library
- Tap image opens lightbox; close on backdrop/Escape
- Section hidden or shows empty state message when no preview images
- Uses `LandingMediaSlot` + `ebc.*` slots

---

## Step 12 — FAQ section (S8)

**Objective:** Accordion FAQ from existing `faq` block in `LandingPage.blocks`.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcFaq.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — wire `sourceKey: faq`

**Dependencies:** Step 8

**Acceptance criteria:**
- Accordion expands/collapses on tap
- Keyboard accessible (Enter/Space toggles)
- Content comes entirely from blocks JSON (no product FAQ table)
- Default: first item open on mobile (configurable via block if supported, else hardcode first open)

---

## Step 13 — UpsellPanel (client)

**Objective:** Render upsell offers from public API; checkbox + per-upsell qty stepper; mobile snap carousel.

**Files to modify:**
- `src/components/landing/UpsellPanel.tsx` (new)
- `src/lib/upsell-pricing.ts` (new) — client display helpers only

**Dependencies:** Step 6

**Acceptance criteria:**
- Fetches offers for main `productId` on mount
- Each card shows: thumbnail, title, `benefitBn`, original/offer price, savings badge, checkbox, qty stepper
- Tapping card toggles checkbox
- `defaultSelected` rule pre-checks at most one upsell
- Hidden when API returns zero offers
- Fires `AddToCart` tracking event on check (hook into existing tracking util)

---

## Step 14 — OrderSummaryLive (client)

**Objective:** Live subtotal, delivery charge, grand total; updates within 300ms when main qty or upsell selection changes.

**Files to modify:**
- `src/components/landing/OrderSummaryLive.tsx` (new)

**Dependencies:** Step 13

**Acceptance criteria:**
- Shows: main product line, each selected upsell line, subtotal, delivery, grand total
- Delivery charge from `LandingSettings` (existing `deliveryChargeDefault`)
- Prices formatted with `৳` prefix
- Totals match what server will compute (same pricing logic as Step 4, mirrored client-side for display)
- Re-renders on qty/selection change without full page reload

---

## Step 15 — Checkout band (order form + upsell + summary)

**Objective:** Single commerce terminal: COD form fields, upsell panel, live summary, submit — adapted from `LandingCheckoutInline`.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcCheckoutBand.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — wire `sourceKey: checkout`
- `src/components/landing-builder/LandingCheckoutInline.tsx` — extract shared form field/validation helpers if useful (minimal refactor only)

**Dependencies:** Steps 7, 13, 14

**Acceptance criteria:**
- Fields: name, phone, address, main product quantity
- BD phone validation: `01[3-9]\d{8}`
- Submit POSTs to `/api/orders` with `itemType` on each line
- Upsell section sits between form fields and order summary
- Success shows order number (inline success state OK for MVP)
- Preview mode disables submit
- `InitiateCheckout` fires on phone focus (existing pattern)

---

## Step 16 — Sticky mobile CTA

**Objective:** Sticky bottom bar after hero scrolls out: price + “অর্ডার” CTA scrolling to checkout.

**Files to modify:**
- `src/components/landing-builder/templates/educational-book-commerce/EbcStickyCta.tsx` (new)
- `EducationalBookCommerceRenderer.tsx` — mount sticky rail

**Dependencies:** Step 9

**Acceptance criteria:**
- Visible on mobile only (`md:hidden`)
- Appears after hero leaves viewport
- Respects `safe-area-inset-bottom`
- Does not cover the submit button (page bottom padding when rail visible)
- Scrolls to checkout anchor on tap

---

## Step 17 — Published landing data loader

**Objective:** Load upsell rules server-side for the educational template so the checkout band can hydrate without an extra client fetch (optional optimization) or confirm client fetch works on published pages.

**Files to modify:**
- `src/lib/published-landing-load.tsx`
- `src/lib/serialize.ts` — extend `LandingProduct` payload if passing upsell preview data
- `src/components/landing/types.ts`

**Dependencies:** Steps 6, 15

**Acceptance criteria:**
- Published educational landing loads product + upsell rules in one server round-trip
- `LandingPageView` receives everything needed for checkout band
- Non-educational landings unchanged (no extra queries)

---

## Step 18 — Landing create API: apply educational skin

**Objective:** On `POST /api/landing-pages` with `educational-book-commerce`, merge Kids Book skin into cloned theme.

**Files to modify:**
- `src/app/api/landing-pages/route.ts`
- `src/lib/educational-theme/index.ts` — add `mergeTemplateThemeWithEducationalSkin()`

**Dependencies:** Steps 1, 2

**Acceptance criteria:**
- Creating a page with this `templateId` sets `theme.educationalSkin: 'kids-book'` by default
- Blocks and theme cloned from catalog as with other templates
- Existing template create flow unaffected

---

## Step 19 — Admin: template gallery + create flow

**Objective:** Make the educational template selectable in admin; default to Kids Book skin (no multi-skin picker needed for MVP).

**Files to modify:**
- `src/components/admin/TemplateGallery.tsx` — ensure new category renders
- `src/components/admin/NewLandingPageForm.tsx` — no extra wizard steps; standard 2-step flow is enough for MVP
- `src/lib/template-access-plan.ts` — add template entry if gating required
- `src/lib/landing-templates/access.ts` — confirm tier gating

**Dependencies:** Steps 2, 18

**Acceptance criteria:**
- Educational template visible in `/admin/landing-pages/new` gallery
- Seller can create page: pick template → title/slug/product/locale → publish
- Live preview shows Kids Book tokens
- Premium gating works per existing rules

---

## Step 20 — Admin: minimal upsell manager on product edit

**Objective:** Let sellers attach upsell products to a main product without a separate screen.

**Files to modify:**
- `src/components/admin/ProductUpsellManager.tsx` (new)
- `src/components/admin/ProductForm.tsx` — embed manager on edit view only
- `src/app/admin/(dashboard)/products/[id]/page.tsx` — pass product id if needed

**Dependencies:** Step 5

**Acceptance criteria:**
- On product edit: add upsell product, set `benefitBn`, discount type/value, priority, `defaultSelected`
- List existing rules; delete rule
- Cannot upsell self
- Changes visible on educational landing after refresh

---

## Step 21 — End-to-end QA pass + demo seed (optional but recommended)

**Objective:** Verify full MVP flow with one demo tenant: 1 book, 2 upsells, 1 published educational landing.

**Files to modify:**
- `prisma/seed.ts` (or `scripts/seed-educational-mvp.ts` new)

**Dependencies:** Steps 1–20

**Acceptance criteria:**
- Seed creates: product with 3+ images, 2 upsell rules, published `educational-book-commerce` landing
- Manual E2E: visit landing → scroll sections → fill form → select upsell → submit → order in admin with main + upsell lines
- Existing non-educational landings and orders still work
- Mobile sticky CTA + preview carousel verified at 375px

---

## Critical path summary

```
1 → 2 → 8 → 9–12 (sections) → 16
3 → 7 ← 4 → 5, 6
4 → 6 → 13 → 14 → 15 → 17
1 → 18 → 19
5 → 20
All → 21
```

**Parallelizable after Step 4:**
- **Track A:** Steps 9–12, 16 (UI sections)
- **Track B:** Steps 5–7 (upsell + orders backend)
- **Track C:** Steps 18–19 (admin create flow)

**Merge point:** Step 15 (checkout band needs both tracks).

---

## MVP definition of done

1. Seller creates an educational landing with Kids Book skin in standard admin flow.
2. Published page shows: Hero → Benefits → Book Preview → FAQ → Order form → Upsell → Live summary.
3. Sticky CTA works on mobile.
4. Order with 1+ upsell creates correct server-priced `Order.items` JSON with `itemType`.
5. Zero new database tables; zero regressions on existing templates.
