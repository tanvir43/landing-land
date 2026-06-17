# Educational Commerce — Architecture & Implementation Plan

This plan extends the existing Sniporder stack (Next.js 14, Prisma, PostgreSQL, landing-builder, `--lp-*` theme tokens) with **minimum necessary changes**. It does not redesign the platform.

**Core architectural decision:** Treat `educational-book-commerce` as a new **bespoke template** in the existing registry pattern (`templateId` + `blocks` + `theme` JSON), with product-sourced trust content in new normalized tables and upsell rules via the **already-present** `ProductUpsell` model.

---

## SECTION A — What Already Exists and Can Be Reused

### Platform & multi-tenancy

| Asset | Location | Reuse for |
|-------|----------|-----------|
| Tenant isolation (`tenantId`, `whereTenant`, `TenantScope`) | `src/lib/tenant-scope.ts`, `src/lib/api-helpers.ts` | All new APIs |
| Custom domain / subdomain routing | `src/app/[slug]/page.tsx`, `src/middleware.ts` | Educational landings publish unchanged |
| Premium template gating | `Tenant.premiumThemesUnlocked`, `src/lib/landing-templates/access.ts` | Gate educational template tier |
| Template access plan overrides | `SiteSettings.templateAccessPlan`, `src/lib/template-access-plan.ts` | Platform control of educational template visibility |

### Landing page system (primary extension surface)

| Asset | Location | Reuse for |
|-------|----------|-----------|
| Template registry (28 templates) | `src/lib/landing-templates/index.ts`, `catalog/*.ts` | Register `educational-book-commerce` the same way |
| Bespoke renderer pattern | `src/components/landing-builder/templates/registry.ts` | Fixed 11-section layout via `sourceKey` routing |
| Block types (15) + `sourceKey` contract | `src/lib/landing-blocks.ts` | Seed benefits, outcomes, FAQ overrides, hero copy in `blocks` |
| `LandingPageView` shell | `src/components/landing-builder/LandingPageView.tsx` | Theme CSS vars, tracking, footer, announcement bar |
| Published page loader | `src/lib/published-landing-load.tsx` | Extend `include` for product reviews/FAQ/author |
| Generic block components | `src/components/landing-builder/blocks/*` | Fallback editors; reference for FAQ/testimonials/feature-grid/bullet-list |
| Media slots | `src/lib/landing-media-slots.ts`, `LandingMediaSlot.tsx` | Cover (3:4), preview carousel aspect ratios |
| Admin landing editor | `LandingPageEditor.tsx`, `NewLandingPageForm.tsx`, `TemplateGallery.tsx` | Extend, not replace |
| Live preview | Editor uses `LandingPageView` with `preview={true}` | Skin switching without refetch |
| `funnelConfig` JSON pattern | `LandingPage.funnelConfig` (step funnels) | Optional `educationalConfig` overrides if block-only editing is insufficient |

### Reference bespoke templates (copy patterns, not code)

| Template | Why it's the blueprint |
|----------|------------------------|
| `structured-trust-commerce` | Hero + trust metrics + testimonials + FAQ + checkout + sticky rail |
| `minimal-fast-commerce` | Sticky mobile CTA (`StickyCommerceRail.tsx`), fast commerce flow |
| `bd-trusted-brand-story-commerce` | Review showcase, author/trust framing |
| `story-led-trust-commerce` | Parent-trust narrative sections |

### Theme system

| Asset | Location | Reuse for |
|-------|----------|-----------|
| `LandingTheme` JSON on `LandingPage.theme` | `src/lib/landing-blocks.ts` | Add optional `educationalSkin` field (parsed, not a new column) |
| `landingThemeStyle()` token pipeline | `src/lib/landing-theme.ts` | Resolve 6 educational skins → `--lp-*` (same as category skins) |
| Category skin registry pattern | `src/lib/landing-category-skins.ts` | Model for `src/lib/educational-theme/` (single template × 6 skins) |
| Theme variant merge on create | `mergeTemplateThemeWithCategorySkin()` | Pattern for `mergeTemplateThemeWithEducationalSkin()` |
| Admin skin picker | `NewLandingPageForm.tsx` (category skin chips) | Reuse UX for educational skin gallery |
| Bengali typography | Root layout fonts, `--lp-font-sans-bn`, `font-bengali` | Educational default locale `bn` |

### Products & commerce

| Asset | Location | Reuse for |
|-------|----------|-----------|
| `Product` model | `prisma/schema.prisma` | `name` (BN), `nameEn`, `price`, `discountPrice`, `stock`, `images[]`, `category` |
| Product admin CRUD | `ProductForm.tsx`, `/api/products/*` | Extend with reviews/FAQ/typed images |
| Image upload (Cloudinary) | `ImageUploadZone.tsx`, `TenantImage` | Cover + preview gallery |
| `LandingProduct` serialization | `src/lib/serialize.ts` | Extend payload for educational sections |
| COD checkout form | `LandingCheckoutInline.tsx` | Base for S9; phone validation, abandoned lead, Meta events |
| Order creation (server price verify) | `src/app/api/orders/route.ts` | Extend for upsell lines + stock |
| Order admin | `orders/page.tsx`, `orders/[id]/page.tsx` | Extend line-item display for upsell type |
| **`ProductUpsell` model (already in schema)** | `prisma/schema.prisma` | Upsell rules — **no new table needed** |
| Tracking | `LandingFunnelTracking.tsx`, `MetaPixelProvider`, CAPI helpers | Extend with `AddToCart` on upsell check |

### What explicitly does NOT exist yet (gaps, not reuse)

- Educational template renderer or catalog entry
- Educational skin registry
- `ProductReview`, `ProductFaq`, `Author`, typed `ProductImage` tables
- Upsell API, admin UI, or checkout integration
- Book preview lightbox / swipe carousel
- `UpsellPanel`, live `OrderSummary` with multi-line totals
- Order API currently **blocks** non-main-product line items

---

## SECTION B — What New Components Need to Be Built

### 1. Educational theme layer (code-only, no DB)

```
src/lib/educational-theme/
  index.ts              # resolveEducationalSkin(), merge helpers
  types.ts              # EducationalSkinId, surface packs
  skins/
    kids-book.ts
    admission-book.ts
    islamic-book.ts
    spoken-english.ts
    parenting.ts
    academic.ts
```

- 6 skins with accent + surface tint per PRD
- Optional hero overlay SVG assets in `/public/templates/educational/`

### 2. Template catalog + renderer

```
src/lib/landing-templates/catalog/educational-book-commerce.ts
src/components/landing-builder/templates/educational-book-commerce/
  EducationalBookCommerceRenderer.tsx   # orchestrator
  EbcSectionShell.tsx                   # shared section chrome
  EbcHero.tsx                           # S1
  EbcBenefits.tsx                       # S2
  EbcBookPreview.tsx                    # S3 (swipe + lightbox)
  EbcAudienceCards.tsx                  # S4 (P1)
  EbcLearningOutcomes.tsx               # S5
  EbcAuthorTrust.tsx                    # S6 (P1)
  EbcReviews.tsx                        # S7
  EbcFaq.tsx                            # S8
  EbcCheckoutBand.tsx                   # S9 + S-U + S10 + S11 (commerce terminal)
  EbcStickyCta.tsx                      # sticky mobile rail
  EbcOrderSummary.tsx                   # live totals
  ebc-utils.ts                          # price formatting, discount badge
```

Register in `templates/registry.ts` and append to `ALL_TEMPLATES` in `index.ts`.

### 3. Commerce client components (shared)

```
src/components/landing/UpsellPanel.tsx          # carousel/list/card modes
src/components/landing/OrderSummaryLive.tsx     # subtotal + delivery + grand total
src/components/landing/BookPreviewLightbox.tsx  # tap-to-zoom
src/lib/upsell-pricing.ts                       # client display prices from rules
src/lib/upsell-pricing.server.ts                # authoritative server pricing
```

### 4. Data access & API

```
src/lib/educational-sections.ts       # parse educational block overrides
src/lib/product-content.ts            # load reviews, FAQ, images, author for a product
src/app/api/products/[id]/reviews/route.ts
src/app/api/products/[id]/faqs/route.ts
src/app/api/products/[id]/upsells/route.ts      # CRUD ProductUpsell
src/app/api/public/upsells/[productId]/route.ts # published upsell offers for checkout
```

### 5. Admin UI (new or extended)

```
src/components/admin/ProductReviewsManager.tsx
src/components/admin/ProductFaqManager.tsx
src/components/admin/ProductImageGallery.tsx     # cover vs preview typing
src/components/admin/AuthorForm.tsx              # P1
src/components/admin/ProductUpsellManager.tsx
src/components/admin/EducationalLandingWizard.tsx  # OR extend NewLandingPageForm
src/components/admin/EducationalContentForm.tsx    # benefits, outcomes, audiences
public/templates/educational-book-commerce.svg     # gallery preview
```

### 6. Thank-you page (recommended)

```
src/app/thank-you/[orderNumber]/page.tsx
```

---

## SECTION C — Database Changes Required (Minimum)

**Principle:** Add only tables that cannot be represented cleanly in existing JSON. Reuse `LandingPage.theme`, `LandingPage.blocks`, `Tenant.settings`, and `Order.items` JSON.

### Already in schema — no migration needed

| Model | Status |
|-------|--------|
| `ProductUpsell` | ✅ Exists with priority, discount types, display types, `benefitBn`, `defaultSelected` |
| `Product.category` (string) | ✅ Sufficient for v1; skip `ProductCategory` table |
| `Product.images[]` | ✅ Keep; dual-read during transition |

### New tables (required)

**`ProductReview`**

- Fields: `id`, `tenantId`, `productId`, `reviewerType (parent|student|teacher)`, `reviewerName`, `rating (1-5)`, `bodyBn`, `bodyEn?`, `isFeatured`, `sortOrder`, `createdAt`
- Index: `@@index([productId, sortOrder])`

**`ProductFaq`**

- Fields: `id`, `tenantId`, `productId`, `questionBn`, `answerBn`, `questionEn?`, `answerEn?`, `sortOrder`, `isOpenDefault`, `createdAt`
- Index: `@@index([productId, sortOrder])`

**`ProductImage`** (minimum to distinguish cover vs preview for S1/S3)

- Fields: `id`, `tenantId`, `productId`, `type (cover|preview|gallery|author)`, `secureUrl`, `publicId?`, `sortOrder`, `width?`, `height?`, `createdAt`
- Index: `@@index([productId, type, sortOrder])`

Dual-read strategy:

- `ProductImage(type=cover)` → cover
- `ProductImage(type=preview)` → S3
- Fallback to legacy `Product.images[]` when empty

### New tables (P1 — defer if cutting scope)

**`Author`**

- Fields: `id`, `tenantId`, `nameBn`, `nameEn?`, `photoUrl?`, `credentialsBn`, `experienceYears?`, `achievements (Json)`, `createdAt`

**`Product.authorId`** — nullable FK on `Product`

### Extensions to existing models (minimal columns)

| Model | Change | Rationale |
|-------|--------|-----------|
| `Order.items` JSON | Add optional `itemType: "main" \| "upsell"`, `upsellRuleId?` to `OrderLineItem` type | Avoid `OrderItem` table in v1; existing admin reads JSON |
| `LandingPage.theme` JSON | Add `educationalSkin?: string` via `parseTheme()` | No column; same as `commerceCategorySkin` |
| `Tenant.settings` JSON | Add `defaultEducationalSkin?: string` | No column |

### Explicitly NOT adding in v1 (avoid scope creep)

| PRD suggestion | Decision |
|----------------|----------|
| `LandingPage.sections` column | Use existing `blocks` + product tables |
| `LandingPage.skin` / `themeFamily` columns | Use `templateId` + `theme.educationalSkin` |
| `OrderItem` table | JSON extension sufficient for v1 |
| `ProductCategory` table | Use `Product.category` string |
| `Order.subtotal`, `fbEventId` columns | Compute subtotal from items; optional later |
| Deprecating `Product.images[]` | Dual-read only; no removal |

### Migration order

1. `ProductReview`, `ProductFaq`
2. `ProductImage`
3. `Author` + `Product.authorId` (P1 batch)

---

## SECTION D — Admin Changes Required

### Product management (`/admin/products`)

| Change | Priority | Notes |
|--------|----------|-------|
| Typed image gallery (cover + preview, drag sort) | P0 | Writes `ProductImage`; dual-writes `images[]` for backward compat |
| Reviews inline CRUD | P0 | `ProductReviewsManager` on edit page |
| FAQ inline CRUD | P0 | `ProductFaqManager` on edit page |
| Author create/link | P1 | `AuthorForm` + product selector |
| Stock enforcement visibility | P0 | Surface stock in form; educational checkout enforces |

Extend `ProductForm.tsx` and `/api/products/[id]` — no new admin route needed.

### Landing page creation

| Change | Priority | Notes |
|--------|----------|-------|
| Add `educational-book-commerce` to `TemplateGallery` | P0 | Category chip: e.g. `bd-educational` |
| Educational wizard branch when template selected | P0 | Steps: Product → Skin (6 swatches) → Content → Upsells & Publish |
| Skin picker with live preview | P0 | Reuse category-skin chip pattern; writes `theme.educationalSkin` |
| Content step: benefits, outcomes, audiences, hero trust badges | P0 | Edits `blocks` with fixed `sourceKey`s |
| FAQ/reviews override toggle | P1 | Default: product-sourced; optional block override |

### Landing page editor (`LandingPageEditor.tsx`)

| Change | Priority | Notes |
|--------|----------|-------|
| Detect `templateId === 'educational-book-commerce'` | P0 | Show educational-specific settings panel |
| Skin gallery in Settings tab | P0 | Instant preview via existing `LandingPageView` |
| Section-focused block editors (not generic block list) | P0 | Map `sourceKey` → tailored forms |
| Hide destructive template swap for educational | P0 | Skins only, not layout swap |
| Upsell preview panel | P0 | Read-only preview of `ProductUpsell` rules |

### Upsell management

| Change | Priority | Notes |
|--------|----------|-------|
| `ProductUpsellManager` scoped to main product | P0 | Accessible from product edit + landing wizard step 4 |
| Validation: max 6, no circular refs, inactive/stock checks | P0 | Server-side on save |
| Drag priority reorder | P1 | Or numeric priority input v1 |

### Orders (`/admin/orders`)

| Change | Priority | Notes |
|--------|----------|-------|
| Line items grouped: main vs upsell | P0 | Read `itemType` from JSON |
| Upsell attach indicator on list | P1 | Badge if any upsell line |

### Tenant settings

| Change | Priority | Notes |
|--------|----------|-------|
| Default educational skin | P1 | In existing tenant settings form |
| Delivery charge | P0 | Already in `SiteSettings`; confirm tenant override path if needed |

### Platform super-admin

| Change | Priority | Notes |
|--------|----------|-------|
| Template access plan entry for `educational-book-commerce` | P0 | `TemplateAccessPlanEditor` |
| Showcase marketing optional update | P2 | Feature educational landing on homepage |

---

## SECTION E — Frontend Changes Required

### Public landing (`educational-book-commerce` renderer)

Fixed section order (blocks `sourceKey` contract):

| Order | Section | Data source |
|-------|---------|-------------|
| S1 | Hero | Product (cover, price, discount) + block copy + trust badges |
| S2 | Benefits | Block `feature-grid` / `sourceKey: benefits` |
| S3 | Book preview | `ProductImage` type=preview (fallback `images[1..]`) |
| S4 | Who is this for | Block `usecases` / `sourceKey: audiences` (P1) |
| S5 | Learning outcomes | Block `bullet-list` / `sourceKey: learning-outcomes` |
| S6 | Author trust | `Author` via product (P1) |
| S7 | Reviews | `ProductReview` (+ aggregate rating) |
| S8 | FAQ | `ProductFaq` (accordion; block override optional) |
| S9 | Order form | Extended `LandingCheckoutInline` |
| S-U | Upsell | `ProductUpsell` rules via public API |
| S10 | Order summary | `OrderSummaryLive` |
| S11 | Final CTA | Block `cta` / `sourceKey: final-cta` |

### Theme / CSS

- Extend `parseTheme()` to accept `educationalSkin`
- Extend `landingThemeStyle(theme, templateId)` to resolve educational skins when `templateId === 'educational-book-commerce'`
- All section components consume `var(--lp-*)` only — no per-skin hardcoded colors

### Checkout band (largest frontend change)

- Lift state: main qty, selected upsells + qty, computed totals
- `UpsellPanel`: CSS scroll-snap carousel on mobile; grid on desktop
- Server submit: `{ items: [{ productId, quantity, itemType, upsellRuleId? }] }`
- BD phone validation: `01[3-9]\d{8}`
- `localStorage` persist form fields keyed by `tenantId`
- Stock: disable submit when `stock === 0`; cap qty `min(10, stock)`

### Sticky CTA

- Adapt `StickyCommerceRail` → `EbcStickyCta`
- Appears after hero leaves viewport; `safe-area-inset-bottom`; body padding when visible

### Book preview

- New horizontal scroll-snap carousel + `BookPreviewLightbox` (no heavy library)
- `fetchpriority="high"` on cover; WebP via Cloudinary transforms

### Tracking extensions

| Event | Trigger |
|-------|---------|
| `ViewContent` | Existing landing load |
| `AddToCart` | Upsell checkbox checked |
| `InitiateCheckout` | Phone field focus (existing pattern) |
| `Purchase` | Order success → thank-you page |

### Published data loading

Extend `loadPublishedLandingViewModel()` to include product reviews, FAQ, images, author, and upsell rules for the educational renderer.

### Backward compatibility guarantee

- All 28 existing templates: **zero render changes**
- Existing orders API behavior unchanged for non-educational landings
- Educational upsell path gated by `landingPage.templateId` or explicit `allowUpsells` flag on order POST

---

## SECTION F — Implementation Roadmap

Tasks are ordered for safe incremental delivery. Complexity: **S** (<1 day), **M** (1–2 days), **L** (2–4 days).

### Phase 0 — Foundation & types

**Task 1 — Educational skin registry (code-only)**

- **Objective**: Define 6 skins and resolver; wire into `parseTheme` + `landingThemeStyle`.
- **Files likely affected**: `src/lib/educational-theme/**`, `src/lib/landing-blocks.ts`, `src/lib/landing-theme.ts`
- **Dependencies**: None
- **Estimated complexity**: M

**Task 2 — Prisma migration: ProductReview + ProductFaq**

- **Objective**: Add review and FAQ tables; regenerate client.
- **Files likely affected**: `prisma/schema.prisma`, migration, `src/generated/prisma`
- **Dependencies**: None
- **Estimated complexity**: S

**Task 3 — Prisma migration: ProductImage**

- **Objective**: Typed sortable images with dual-read helper.
- **Files likely affected**: `prisma/schema.prisma`, `src/lib/product-images.ts` (new)
- **Dependencies**: Task 2
- **Estimated complexity**: S

**Task 4 — Extend OrderLineItem type**

- **Objective**: Add `itemType`, `upsellRuleId?` to `src/lib/types.ts` and `serializeOrder`.
- **Files likely affected**: `src/lib/types.ts`, `src/lib/serialize.ts`
- **Dependencies**: None
- **Estimated complexity**: S

### Phase 1 — Product content APIs & admin

**Task 5 — Product content loaders**

- **Objective**: `loadProductEducationalContent(productId)` with tenant scope + dual-read images.
- **Files likely affected**: `src/lib/product-content.ts`
- **Dependencies**: Tasks 2, 3
- **Estimated complexity**: M

**Task 6 — Reviews API**

- **Objective**: CRUD `/api/products/[id]/reviews` with tenant scoping.
- **Files likely affected**: `src/app/api/products/[id]/reviews/route.ts`, `[reviewId]/route.ts`
- **Dependencies**: Task 2
- **Estimated complexity**: M

**Task 7 — FAQ API**

- **Objective**: CRUD `/api/products/[id]/faqs`.
- **Files likely affected**: `src/app/api/products/[id]/faqs/route.ts`, `[faqId]/route.ts`
- **Dependencies**: Task 2
- **Estimated complexity**: M

**Task 8 — ProductImage API**

- **Objective**: Upload/reorder/delete typed images; dual-write `Product.images[]`.
- **Files likely affected**: `src/app/api/products/[id]/images/route.ts`, extend product PATCH
- **Dependencies**: Task 3
- **Estimated complexity**: M

**Task 9 — Admin: ProductReviewsManager + ProductFaqManager**

- **Objective**: Inline CRUD on product edit page.
- **Files likely affected**: `src/components/admin/ProductReviewsManager.tsx`, `ProductFaqManager.tsx`, `src/components/admin/ProductForm.tsx`
- **Dependencies**: Tasks 6, 7
- **Estimated complexity**: M

**Task 10 — Admin: ProductImageGallery**

- **Objective**: Cover/preview upload UI with drag sort.
- **Files likely affected**: `src/components/admin/ProductImageGallery.tsx`, `src/components/admin/ProductForm.tsx`
- **Dependencies**: Task 8
- **Estimated complexity**: M

**Task 11 — Author model + admin (P1)**

- **Objective**: Migration, API, `AuthorForm`, link on product.
- **Files likely affected**: `prisma/schema.prisma`, `src/components/admin/AuthorForm.tsx`
- **Dependencies**: Task 2
- **Estimated complexity**: M

### Phase 2 — Upsell engine (backend)

**Task 12 — Upsell pricing service**

- **Objective**: Server-side price computation from `ProductUpsell` rules (none/fixed/percent).
- **Files likely affected**: `src/lib/upsell-pricing.server.ts`
- **Dependencies**: None
- **Estimated complexity**: M

**Task 13 — Upsell admin API**

- **Objective**: CRUD `/api/products/[id]/upsells` with circular/inactive/stock validation.
- **Files likely affected**: `src/app/api/products/[id]/upsells/route.ts`, `[upsellId]/route.ts`
- **Dependencies**: Task 12
- **Estimated complexity**: M

**Task 14 — Public upsell offers API**

- **Objective**: `GET /api/public/upsells/[productId]` for published checkout (active rules + resolved prices).
- **Files likely affected**: `src/app/api/public/upsells/[productId]/route.ts`
- **Dependencies**: Task 12
- **Estimated complexity**: S

**Task 15 — Extend order POST for upsells**

- **Objective**: Allow upsell line items when landing is educational; server re-price; stock check; preserve existing behavior for other templates.
- **Files likely affected**: `src/app/api/orders/route.ts`
- **Dependencies**: Tasks 4, 12, 14
- **Estimated complexity**: L

**Task 16 — Admin: ProductUpsellManager**

- **Objective**: Configure upsells from product edit + landing wizard.
- **Files likely affected**: `src/components/admin/ProductUpsellManager.tsx`
- **Dependencies**: Task 13
- **Estimated complexity**: M

### Phase 3 — Educational template (catalog + renderer)

**Task 17 — Template catalog entry**

- **Objective**: `educational-book-commerce.ts` with BN default blocks, all `sourceKey`s, default skin.
- **Files likely affected**: `src/lib/landing-templates/catalog/educational-book-commerce.ts`, `src/lib/landing-templates/index.ts`, `src/lib/landing-templates/product-plan.ts`, `public/templates/educational-book-commerce.svg`
- **Dependencies**: Task 1
- **Estimated complexity**: M

**Task 18 — Register bespoke renderer**

- **Objective**: Shell renderer routing blocks by `sourceKey`; register in `templates/registry.ts`.
- **Files likely affected**: `src/components/landing-builder/templates/educational-book-commerce/EducationalBookCommerceRenderer.tsx`, `src/components/landing-builder/templates/registry.ts`
- **Dependencies**: Task 17
- **Estimated complexity**: M

**Task 19 — Content sections S1–S8, S11**

- **Objective**: Hero, benefits, preview, audiences, outcomes, author, reviews, FAQ, final CTA.
- **Files likely affected**: `src/components/landing-builder/templates/educational-book-commerce/Ebc*.tsx`
- **Dependencies**: Tasks 5, 18
- **Estimated complexity**: L

**Task 20 — Book preview carousel + lightbox**

- **Objective**: S3 swipe + zoom component.
- **Files likely affected**: `EbcBookPreview.tsx`, `src/components/landing/BookPreviewLightbox.tsx`
- **Dependencies**: Task 19
- **Estimated complexity**: M

**Task 21 — Extend published landing loader**

- **Objective**: Include product reviews, FAQ, images, upsell rules in view model.
- **Files likely affected**: `src/lib/published-landing-load.tsx`, `src/lib/serialize.ts`
- **Dependencies**: Tasks 5, 14
- **Estimated complexity**: M

**Task 22 — Ebc media slots**

- **Objective**: Add `ebc.*` entries to `landing-media-slots.ts`.
- **Files likely affected**: `src/lib/landing-media-slots.ts`
- **Dependencies**: Task 19
- **Estimated complexity**: S

### Phase 4 — Checkout band (S9, S-U, S10, S11)

**Task 23 — UpsellPanel client component**

- **Objective**: Carousel/list/card modes; checkbox + qty; `AddToCart` tracking.
- **Files likely affected**: `src/components/landing/UpsellPanel.tsx`, `src/lib/upsell-pricing.ts`
- **Dependencies**: Task 14
- **Estimated complexity**: L

**Task 24 — OrderSummaryLive**

- **Objective**: Live subtotal/delivery/grand total <300ms update.
- **Files likely affected**: `src/components/landing/OrderSummaryLive.tsx`
- **Dependencies**: Task 23
- **Estimated complexity**: M

**Task 25 — EbcCheckoutBand**

- **Objective**: Integrate extended checkout form + upsell + summary + final CTA; replace standalone `LandingCheckoutInline` for this template.
- **Files likely affected**: `src/components/landing-builder/templates/educational-book-commerce/EbcCheckoutBand.tsx`, refactor shared fields from `src/components/landing-builder/LandingCheckoutInline.tsx`
- **Dependencies**: Tasks 15, 23, 24
- **Estimated complexity**: L

**Task 26 — Sticky CTA**

- **Objective**: `EbcStickyCta` adapted from `StickyCommerceRail`.
- **Files likely affected**: `src/components/landing-builder/templates/educational-book-commerce/EbcStickyCta.tsx`
- **Dependencies**: Task 19
- **Estimated complexity**: S

**Task 27 — Thank-you page**

- **Objective**: `/thank-you/[orderNumber]` with Purchase pixel reliability.
- **Files likely affected**: `src/app/thank-you/[orderNumber]/page.tsx`
- **Dependencies**: Task 15
- **Estimated complexity**: M

### Phase 5 — Admin landing wizard & editor

**Task 28 — Template gallery + access gating**

- **Objective**: Show educational template in gallery; tier/access plan entry.
- **Files likely affected**: `src/components/admin/TemplateGallery.tsx`, `src/lib/template-access-plan.ts`, `src/components/admin/TemplateAccessPlanEditor.tsx`
- **Dependencies**: Task 17
- **Estimated complexity**: S

**Task 29 — Educational wizard in NewLandingPageForm**

- **Objective**: 4-step flow: product → skin → content → upsells/publish.
- **Files likely affected**: `src/components/admin/NewLandingPageForm.tsx` or `src/components/admin/EducationalLandingWizard.tsx`
- **Dependencies**: Tasks 1, 17, 16
- **Estimated complexity**: L

**Task 30 — LandingPageEditor educational mode**

- **Objective**: Skin picker, section-specific editors, upsell preview.
- **Files likely affected**: `src/components/admin/LandingPageEditor.tsx`, `src/components/admin/EducationalContentForm.tsx`
- **Dependencies**: Tasks 17, 29
- **Estimated complexity**: L

**Task 31 — API: merge educational skin on create**

- **Objective**: `POST /api/landing-pages` applies `mergeTemplateThemeWithEducationalSkin`.
- **Files likely affected**: `src/app/api/landing-pages/route.ts`, `src/lib/educational-theme/index.ts`
- **Dependencies**: Tasks 1, 17
- **Estimated complexity**: S

### Phase 6 — Orders admin, tracking, polish

**Task 32 — Order detail upsell breakdown**

- **Objective**: Group main vs upsell lines in admin.
- **Files likely affected**: `src/app/admin/(dashboard)/orders/[id]/page.tsx`
- **Dependencies**: Task 4
- **Estimated complexity**: S

**Task 33 — Tracking extensions**

- **Objective**: `AddToCart` on upsell; verify Purchase on thank-you.
- **Files likely affected**: `src/lib/tracking/landing-events.ts`, `src/components/tracking/LandingFunnelTracking.tsx`
- **Dependencies**: Tasks 23, 27
- **Estimated complexity**: M

**Task 34 — Landing analytics upsell attach rate**

- **Objective**: % orders with upsell on landing analytics dashboard.
- **Files likely affected**: `src/components/admin/LandingAnalyticsDashboard.tsx`, analytics query helpers
- **Dependencies**: Task 4
- **Estimated complexity**: M

**Task 35 — Performance & mobile QA pass**

- **Objective**: LCP budget, WebP transforms, Bengali typography, 360–428px QA.
- **Files likely affected**: Educational template components, Cloudinary transforms
- **Dependencies**: Tasks 19–26
- **Estimated complexity**: M

**Task 36 — Seed demo tenant**

- **Objective**: 1 book, 3 upsells, 6-skin showcase landing for QA/pilot.
- **Files likely affected**: `prisma/seed.ts` (or seed script)
- **Dependencies**: All above
- **Estimated complexity**: S

**Task 37 — Tenant isolation tests**

- **Objective**: API tests: cross-tenant product/upsell/order access denied.
- **Files likely affected**: Test suite (existing) or new test files
- **Dependencies**: Tasks 6, 13, 15
- **Estimated complexity**: M

### Dependency graph (critical path)

```
Task 1 (skins) ──► Task 17 (catalog) ──► Task 18 (renderer) ──► Task 19 (sections)
Task 2–3 (DB) ──► Task 5 (loaders) ──► Task 21 (published load) ──► Task 19
Task 12 (pricing) ──► Task 13–14 (upsell APIs) ──► Task 15 (orders) ──► Task 25 (checkout band)
Task 23 (UpsellPanel) ──► Task 24 (summary) ──► Task 25
Task 29 (wizard) depends on Tasks 1, 17, 16
```

### Recommended parallel tracks after Phase 0

- **Track A**: Tasks 5–11 (product admin)
- **Track B**: Tasks 12–16 (upsell backend)
- **Track C**: Tasks 1, 17–18 (template shell)

Merge at Task 19 (sections need product data) and Task 25 (checkout needs upsell API).

### Scope cuts if timeline pressure

| Cut | Impact |
|-----|--------|
| Defer S4 (audiences) + S6 (author) | Saves ~2 tasks; landing still converts |
| Defer analytics upsell rate (Task 34) | Admin still shows line items |
| Defer thank-you page (use inline success) | Weaker Purchase pixel reliability |

**Non-negotiable (P0):** Tasks 12–16 (upsell), 15 (order API), 23–25 (checkout band), 19 (S1–S3, S5, S7–S8), 17–18 (template).

### Exit criteria (definition of done)

1. Seller creates educational landing in admin wizard with skin + product in <15 min.
2. Published page renders all P0 sections in fixed order with BN defaults.
3. Order with 2 upsells creates correct server-priced JSON line items with `itemType`.
4. Existing templates and all current tenants unaffected.
5. Mobile sticky CTA, preview carousel, and FAQ accordion functional on 375px.
6. Meta `ViewContent`, `InitiateCheckout`, `Purchase` fire; `AddToCart` on upsell check.

