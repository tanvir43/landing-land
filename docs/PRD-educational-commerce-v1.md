# Sniporder Educational Commerce — Product Requirements Document (PRD)

**Document version:** 1.0  
**Date:** June 16, 2026  
**Status:** Draft for review  
**Product:** Sniporder — Multi-tenant landing commerce for Bangladeshi educational book sellers  
**Author:** Product & Engineering (derived from Educational Theme specification)

---

## Table of contents

1. [Executive summary](#1-executive-summary)
2. [Problem statement](#2-problem-statement)
3. [Goals, non-goals & success metrics](#3-goals-non-goals--success-metrics)
4. [Users & personas](#4-users--personas)
5. [Product scope](#5-product-scope)
6. [Current state vs. target state](#6-current-state-vs-target-state)
7. [Functional requirements](#7-functional-requirements)
8. [Non-functional requirements](#8-non-functional-requirements)
9. [UX & design requirements](#9-ux--design-requirements)
10. [Theme & skin system](#10-theme--skin-system)
11. [Upsell engine (core differentiator)](#11-upsell-engine-core-differentiator)
12. [Data model requirements](#12-data-model-requirements)
13. [Admin panel requirements](#13-admin-panel-requirements)
14. [Multi-tenant & isolation](#14-multi-tenant--isolation)
15. [Analytics & tracking](#15-analytics--tracking)
16. [Technical architecture decisions](#16-technical-architecture-decisions)
17. [User stories & acceptance criteria](#17-user-stories--acceptance-criteria)
18. [Phased delivery plan](#18-phased-delivery-plan)
19. [Risks, dependencies & open questions](#19-risks-dependencies--open-questions)
20. [Appendix](#20-appendix)

---

## 1. Executive summary

Sniporder is a multi-tenant SaaS platform that lets Bangladeshi educational book sellers launch **high-converting, Facebook-ad-optimized landing pages** for individual books — with cash-on-delivery checkout and a post-intent **upsell engine** to increase average order value (AOV).

This PRD defines **v1 of the Educational Theme Family**: one fixed landing layout, six curated visual skins (Kids Book, Admission Book, Islamic Book, Spoken English, Parenting, Academic), and a JSON-configurable content + commerce layer. The product targets parents and students arriving from mobile Facebook ads, optimizes for trust and speed, and gives sellers a no-code admin experience.

**Strategic bet:** Conversion and AOV lift come from vertical-specific defaults (parent trust, Bengali typography, COD clarity, book-bundle upsells) — not from offering 25 generic templates.

**Platform context:** Sniporder already exists as a Next.js 14 + Prisma + PostgreSQL multi-tenant app with products, orders, landing pages, theme tokens (`--lp-*`), and admin. This PRD specifies **what to build on top of that foundation**, not a greenfield rewrite.

---

## 2. Problem statement

### 2.1 Seller pain

Educational book sellers in Bangladesh (children's books, admission prep, Islamic texts, spoken English, parenting, academic) run Facebook ads to single-product landing experiences. Today they typically:

- Use generic Shopify/WooCommerce pages not tuned for BD COD psychology
- Lack Bengali-first, parent-trust layouts
- Miss bundle/upsell flows at the moment of highest purchase intent
- Spend hours on design instead of ad creative and fulfillment

### 2.2 Buyer pain (Facebook mobile traffic)

Parents and students on mid-range Android phones need:

- Immediate clarity: real book cover, real price, real discount, COD trust
- Proof: previews, reviews, author credentials, FAQ for objections
- Frictionless checkout: name, phone, address, quantity — no payment gateway friction
- Optional add-ons without re-entering the funnel

### 2.3 Platform pain

Sniporder's current landing system supports many templates and mood variants but:

- No **education-vertical** theme family with curated skins
- No structured **11-section** educational landing contract
- **No upsell engine** (highest revenue lever is unbuilt)
- Product metadata (reviews, FAQ, author, preview gallery) is not first-class in schema

---

## 3. Goals, non-goals & success metrics

### 3.1 Product goals (v1)

| ID | Goal | Measure |
|----|------|---------|
| G1 | Seller launches an educational landing in < 15 minutes | Median time from "New landing" to publish |
| G2 | Mobile-first conversion optimized for FB traffic | Landing → order conversion rate |
| G3 | AOV lift via post-form upsells | % orders with ≥1 upsell; AOV delta vs. no-upsell control |
| G4 | Parent trust & readability | Bounce rate < 60% on mobile ad traffic |
| G5 | Tenant-safe multi-tenancy | Zero cross-tenant data leakage in QA + prod audits |

### 3.2 Success metrics (90 days post-launch)

| Metric | Target | Notes |
|--------|--------|-------|
| Landing publish rate | ≥ 70% of onboarded tenants publish ≥1 educational page | Activation |
| Median mobile LCP | < 2.5s on 4G | Facebook mobile |
| Order conversion (visitor → order) | ≥ 2.5% baseline; stretch 4% | Vertical-dependent |
| Upsell attach rate | ≥ 25% of orders include ≥1 upsell | Primary revenue KPI |
| AOV uplift | ≥ +20% vs. main-product-only | Compared per tenant pre/post |
| Admin task completion | Product + landing + upsell setup without support ticket | Qualitative + ticket volume |
| Checkout form abandonment | < 40% after `InitiateCheckout` event | Funnel |

### 3.3 Non-goals (v1)

- Online payment (bKash, Nagad, SSLCommerz) — COD only
- Multi-product storefront / catalog browsing
- Inventory sync with external ERP
- AI-generated copy or images
- Additional theme families beyond **Educational**
- Free-form tenant color pickers (curated skins only)
- Laravel/Livewire rewrite (see §16 — extend existing Next.js stack)
- SMS/WhatsApp order confirmation automation (stub/hook only)
- Per-zone delivery pricing

---

## 4. Users & personas

### P1 — Book seller (tenant admin)

- Runs 5–50 SKUs; markets via Facebook ads
- Bengali-first; limited technical skill
- Needs: fast landing launch, upsell configuration, order list, COD workflow

### P2 — Parent buyer (primary)

- Age 28–45; clicks ad on phone
- Wants: trust, price clarity, COD, quick form
- Objections: "original book?", "delivery time?", "age appropriate?"

### P3 — Student buyer (secondary)

- Admission / spoken English segments
- Wants: syllabus outcomes, preview pages, peer reviews

### P4 — Platform super-admin

- Manages tenants, domains, template access, showcase
- Needs: isolation guarantees, analytics rollup, support tooling

---

## 5. Product scope

### 5.1 In scope (v1)

1. **Educational theme family** — single layout, 6 skins
2. **11-section landing page** + upsell + summary + final CTA
3. **Product catalog extensions** — categories, images (cover/preview), reviews, FAQ, author
4. **Upsell engine** — rules, pricing, UI, order line items
5. **Admin** — product, landing wizard, upsell config, orders
6. **Multi-tenant** — extend existing isolation (products, landings, orders, domains)
7. **Mobile CRO** — sticky CTA, carousel, validation, performance budget
8. **Meta Pixel** — standard e-commerce events

### 5.2 Out of scope (v1)

See §3.3.

---

## 6. Current state vs. target state

| Capability | Current (Sniporder repo) | Target (this PRD) |
|------------|--------------------------|-------------------|
| Stack | Next.js 14, Prisma, PostgreSQL, Tailwind 3 | Extend same stack |
| Multi-tenant | Host/subdomain/custom domain, `TenantScope` patterns | Reuse; assign theme + skin per tenant/landing |
| Products | CRUD, images[], variants JSON, stock field | + categories, typed images, reviews, FAQ, author |
| Orders | COD, JSON line items, landing attribution | + typed `order_items`, upsell `item_type`, server price verify |
| Landing pages | `templateId`, `blocks` JSON, `theme` JSON | + `educational` template, `skin` field, structured `sections` |
| Theme system | `--lp-*` tokens, category skin blueprint (docs) | Implement **educational** family + 6 skins in registry |
| Checkout | `CheckoutDrawer`, `LandingCheckoutInline` | Extend with upsell panel + live summary |
| Upsells | Not implemented | Full engine (P0) |
| Admin | Products, orders, landing editor | + educational wizard, upsell manager, author/FAQ/reviews |

---

## 7. Functional requirements

Requirements use **MUST / SHOULD / MAY** (RFC 2119 style).

### 7.1 Landing page — section contract

The educational landing **MUST** render sections in this fixed order:

| ID | Section | MUST contain | Priority |
|----|---------|--------------|----------|
| S1 | Hero | Cover, title, short desc, discount badge, price, CTA, trust indicators | P0 |
| S2 | Benefits | 3–6 cards: icon, title, description | P0 |
| S3 | Book preview | Multiple images; swipe; tap-to-zoom | P0 |
| S4 | Who is this for | Student, Parent, Teacher, Candidate cards | P1 |
| S5 | What you will learn | Checkmark list of outcomes | P0 |
| S6 | Author / publisher trust | Photo, credentials, experience, badges | P1 |
| S7 | Customer reviews | Rating summary, testimonial cards, parent/student filter | P0 |
| S8 | FAQ | Accordion | P0 |
| S9 | Order form | Name, phone, address, quantity; validation | P0 |
| S-U | Upsell | See §11 | P0 |
| S10 | Order summary | Main, upsells, subtotal, delivery, grand total; live update | P0 |
| S11 | Final CTA | Urgency, limited stock, offer reminder, submit CTA | P1 |

**S1 — Hero**

- MUST show `compare_at_price` strikethrough when discount exists
- MUST show discount as percentage badge (e.g. `৩০% ছাড়`)
- CTA MUST scroll to `#order-form` (not external URL)
- Trust indicators MUST include at minimum: COD, fast delivery, original product (configurable labels)
- Cover tap SHOULD open preview lightbox

**S3 — Book preview**

- MUST support ≥2 preview images
- MUST support horizontal swipe on mobile
- MUST support zoom in lightbox (pinch or double-tap)
- Images sourced from `product_images` where `type = preview`

**S8 — FAQ**

- MUST use accordion (one or multiple open — configurable; default top 3 open on mobile)
- Content from `product_faqs` or landing `sections.faq` override

**S9 — Order form**

- Fields MUST: `customer_name`, `customer_phone`, `customer_address`, `quantity`
- Phone MUST validate Bangladesh mobile: `01[3-9]XXXXXXXX` (11 digits)
- Quantity MUST respect `stock_qty` (disable submit if 0)
- Payment method MUST be COD only in v1
- SHOULD persist name/phone/address in `localStorage` keyed by `tenant_id`

**S10 — Order summary**

- MUST update within 300ms of quantity or upsell change
- MUST show delivery charge from tenant/site settings
- MUST match server-computed total on submit (no client trust)

**S11 — Final CTA**

- MUST NOT show false scarcity in hero (Facebook policy); urgency copy allowed here only
- Copy configurable per landing in `sections.final_cta`

### 7.2 Sticky mobile CTA

- MUST appear after hero leaves viewport
- MUST show price + primary CTA
- MUST scroll to order form on tap
- MUST respect `safe-area-inset-bottom`
- MUST not obscure order submit button (body padding when visible)

### 7.3 Product catalog

**Product**

- MUST support `title_bn`, optional `title_en`, `slug`, `price`, `compare_at_price`, `stock_qty`, `is_active`
- MUST belong to one `tenant_id`
- MAY belong to `product_category`
- MAY link to `author`

**Product images**

- Types MUST: `cover`, `preview`, `gallery`, `author`
- MUST support sort order
- Cover used in hero; preview in S3

**Reviews**

- MUST: reviewer type (`parent` | `student` | `teacher`), name, rating 1–5, body (BN), featured flag
- S7 MUST show aggregate rating (avg + count)

**FAQ**

- MUST: question_bn, answer_bn, sort_order, optional `is_open_default`

**Author**

- MUST: name_bn, photo, credentials_bn, experience_years, achievements (JSON array)

### 7.4 Orders

- MUST generate unique `order_number` per tenant
- MUST store `landing_page_id` for attribution
- MUST create `order_items` rows: `main` and `upsell` types
- MUST recompute prices server-side on create
- SHOULD capture `utm_source` / `fbclid` when present
- SHOULD emit Meta `Purchase` on success
- Stock decrement: SHOULD in v1 if `stock_qty > 0`; MUST block order if insufficient stock when enforcement enabled

### 7.5 Localization

- Default locale MUST be `bn` for educational landings
- UI copy MUST be Bengali for sections, form labels, errors, upsell titles
- Spoken English skin MAY use mixed EN/BN in hero only (configurable)
- Prices MUST display with `৳` prefix

---

## 8. Non-functional requirements

### 8.1 Performance

| Requirement | Target |
|-------------|--------|
| LCP (mobile 4G) | < 2.5s |
| Hero image weight | < 80KB WebP |
| TTI | < 4s on mid-range Android |
| JS (checkout + upsell) | Minimal client state; no heavy carousel libraries required |

### 8.2 Security

- All product/order/upsell queries MUST be tenant-scoped
- Order API MUST rate-limit (e.g. 10/min per IP per tenant)
- Admin routes MUST require authenticated role
- No PII in client-side logs

### 8.3 Reliability

- Order creation MUST be transactional (order + items + optional stock)
- Idempotency: duplicate submit within 5s SHOULD return same order or reject gracefully

### 8.4 Accessibility

- Touch targets ≥ 44×44px
- Form fields MUST have labels
- FAQ accordion MUST support keyboard
- Color contrast MUST meet WCAG AA for body text on surfaces (per skin QA)

### 8.5 Compatibility

- MUST support Chrome Android 10+, Safari iOS 14+
- MUST work on 360px–428px widths primary

---

## 9. UX & design requirements

### 9.1 Brand & design language

Inspired by **Tutum**-style educational trust:

- Friendly, trustworthy, educational, parent-focused, modern, high-converting
- Mobile-first, fast, clean spacing, high readability
- Facebook-ad optimized: value prop in <3 seconds

### 9.2 Color palette (base tokens)

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#19B5B8` | Brand, links, accents |
| Secondary | `#FFD54A` | Highlights, badges |
| Background | `#FFFFFF` | Page bg |
| Text | `#1F2937` | Body |
| Success | `#22C55E` | Validation success |
| Warning | `#F59E0B` | Low stock |
| Error | `#EF4444` | Validation errors |

Skins override **accent** and **surface tint** only; layout unchanged.

### 9.3 Typography

- **Hind Siliguri** — Bengali display and body
- **Inter** — English numerals, secondary labels
- Bengali body: 16px min mobile, line-height 1.75

### 9.4 Key UX flows

**Primary flow**

```
FB Ad → Landing (S1) → Scroll/trust (S2–S8) → Form (S9) → Upsell (S-U) → Summary (S10) → Submit (S11) → Thank you
```

**Sticky CTA flow**

```
Scroll past hero → Sticky bar → Tap → Scroll to S9
```

### 9.5 Copy standards (Bengali)

| Element | Default copy |
|---------|--------------|
| Hero CTA | `এখনই অর্ডার করুন` |
| COD badge | `ক্যাশ অন ডেলিভারি` |
| Upsell title A | `এই বইয়ের সাথে এগুলোও উপকারী হতে পারে` |
| Upsell title B | `আপনার সন্তানের শেখাকে আরও সমৃদ্ধ করুন` |
| Submit | `অর্ডার নিশ্চিত করুন` |
| Phone error | `সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন` |
| Success | `অর্ডার নিশ্চিত! আমরা শীঘ্রই কল করব` |

### 9.6 Wireframe reference

**Mobile hero (375px)**

```
┌─────────────────────────────┐
│ [announcement bar optional] │
├─────────────────────────────┤
│      ┌─────────────┐        │
│      │  BOOK COVER │        │
│      │   (3:4)     │        │
│      └─────────────┘        │
│   [৩০% ছাড়] badge           │
│   Spoken English for Kids   │
│   ছোটদের জন্য সহজ ইংরেজি...  │
│   ৳890  ৳1,290               │
│   ★4.8  COD  Fast delivery  │
│ ┌─────────────────────────┐ │
│ │   এখনই অর্ডার করুন      │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

**Order + upsell + summary band**

```
┌─────────────────────────────┐
│ অর্ডার ফর্ম                  │
│ নাম: [____________]         │
│ মোবাইল: [___________]       │
│ ঠিকানা: [___________]       │
│ পরিমাণ: [−] 1 [+]           │
├─────────────────────────────┤
│ এই বইয়ের সাথে এগুলোও...      │
│ ┌──────────────────┐ →snap  │
│ │☑ Vocab Book ৳320│        │
│ └──────────────────┘        │
├─────────────────────────────┤
│ মূল পণ্য          ৳890     │
│ Vocab Book         ৳320     │
│ সাবটোটাল         ৳1,210    │
│ ডেলিভারি            ৳60      │
│ ─────────────────────       │
│ মোট              ৳1,270     │
│ [অর্ডার নিশ্চিত করুন]       │
└─────────────────────────────┘
```

**Desktop (≥1024px):** Order band uses 60% form + upsell / 40% sticky summary.

---

## 10. Theme & skin system

### 10.1 Configuration contract

Every educational landing MUST resolve:

```json
{
  "theme": "educational",
  "skin": "kids-book"
}
```

- `theme` → layout, section order, component registry
- `skin` → accent colors, imagery, typography weight — **no layout change**

### 10.2 Supported skins

| Skin ID | Label (BN) | Accent | Surface tint | Audience |
|---------|------------|--------|--------------|----------|
| `kids-book` | কিডস বুক | `#FF6B6B` | `#FFF8F0` | Children's books |
| `admission-book` | ভর্তি প্রস্তুতি | `#1E3A5F` | `#F8FAFC` | Admission prep |
| `islamic-book` | ইসলামিক বই | `#0D9488` | `#F5F0E8` | Islamic books |
| `spoken-english` | স্পোকেন ইংলিশ | `#19B5B8` | `#FFFFFF` | Spoken English |
| `parenting` | প্যারেন্টিং | `#E07A5F` | `#FAF7F2` | Parenting |
| `academic` | একাডেমিক | `#4F46E5` | `#F9FAFB` | Academic |

### 10.3 Requirements

- Skins MUST be defined in code registry (JSON config files), not DB
- Runtime MUST map skin → CSS variables (extend existing `--lp-*` or introduce `--so-*` alias layer)
- Tenant MUST have `default_skin`; landing MAY override
- Admin MUST show skin gallery with swatches + Bangla labels
- Switching skin MUST NOT alter `blocks` structure or section order
- Preview in admin MUST update skin instantly without refetching content

### 10.4 Imagery per skin

Each skin SHOULD ship:

- Hero pattern/overlay SVG (low opacity)
- Default cover placeholder
- Icon style hint (`playful-rounded` vs `sharp-academic`)

### 10.5 Integration with existing theme blueprint

Align with [`THEME_SYSTEM_BLUEPRINT.md`](./THEME_SYSTEM_BLUEPRINT.md) and [`CATEGORY_SKIN_ARCHITECTURE.md`](./CATEGORY_SKIN_ARCHITECTURE.md):

- Add `educationalSkin` (or `commerceCategorySkin`) to `LandingTheme`
- Resolve via `resolveLandingTheme({ templateId: 'educational-book-commerce', educationalSkin })`
- Reuse `landingThemeStyle()` pipeline for token derivation and checkout CTA contrast

---

## 11. Upsell engine (core differentiator)

### 11.1 Positioning

- Upsell section MUST render **immediately below order form fields**, **above** order summary
- This is the **highest-priority** v1 feature for revenue impact

### 11.2 Upsell card requirements

Each card MUST show:

- Thumbnail
- Product title
- Short benefit line (`benefit_bn`)
- Original price (strikethrough if discounted)
- Offer price
- Savings badge (e.g. `৩০% সাশ্রয়`)
- Checkbox: `অর্ডারে যোগ করুন`
- Quantity stepper (independent from main product qty)

### 11.3 Business rules

| Rule | Requirement |
|------|-------------|
| Max upsells per product | 6 |
| Default selected | Max 1 upsell MAY be pre-checked |
| Inactive/out-of-stock upsell | MUST NOT appear (or show disabled with reason) |
| Circular upsell | MUST be prevented at save time |
| Discount types | `none`, `fixed`, `percent` |
| Display types | `list`, `card`, `carousel` (per product or landing override) |
| Priority | Lower number = higher position |
| Pricing | Server authoritative; client display is illustrative |

### 11.4 UI behavior

- Mobile: horizontal snap carousel, ~85vw card width
- Desktop: 2–3 column grid for `card`; full width rows for `list`
- Tapping card toggles checkbox (full card hit area)
- Summary MUST update on check/uncheck and qty change within 300ms

### 11.5 Order persistence

- Each selected upsell MUST create `order_items` row with `item_type = upsell`
- Line MUST snapshot `title_bn` and `unit_price` at order time

---

## 12. Data model requirements

### 12.1 New models (Prisma)

| Model | Purpose |
|-------|---------|
| `ProductCategory` | Tenant-scoped categories; optional `skinHint` |
| `ProductImage` | Typed, sortable images (replaces or supplements `Product.images[]`) |
| `ProductReview` | Reviews with type and featured flag |
| `ProductFaq` | FAQ per product |
| `Author` | Author/publisher trust block |
| `ProductUpsell` | Rules: priority, discount, display, defaultSelected |
| `OrderItem` | Normalized line items (replaces JSON-only items over time) |

### 12.2 Extended models

| Model | Extensions |
|-------|------------|
| `Product` | `categoryId`, `authorId`, `compareAtPrice`, Bengali title alignment |
| `LandingPage` | `themeFamily`, `skin`, `sections` JSON, `templateId = educational-book-commerce` |
| `Tenant` | `defaultThemeFamily`, `defaultSkin` |
| `Order` | `subtotal`, separate from `grandTotal`; `fbEventId` optional |

### 12.3 `landing_pages.sections` JSON schema (minimum)

```json
{
  "benefits": [{ "icon": "book-open", "titleBn": "", "descBn": "" }],
  "audiences": [{ "key": "parent", "titleBn": "", "descBn": "" }],
  "learningOutcomes": ["string"],
  "finalCta": { "urgencyBn": "", "offerReminderBn": "" },
  "upsell": { "titleVariant": "a", "displayType": "carousel" },
  "hero": { "trustBadges": ["cod", "fast_delivery", "original"] }
}
```

### 12.4 Migration strategy

- Phase A: Add new tables; keep `Product.images[]` for backward compatibility
- Phase B: Dual-write images to `ProductImage`
- Phase C: Educational template reads `ProductImage` first, falls back to legacy array
- Orders: Write both JSON `items` and `OrderItem` rows during transition

---

## 13. Admin panel requirements

### 13.1 Product management

| Feature | Priority |
|---------|----------|
| CRUD product with BN/EN titles | P0 |
| Category assignment | P1 |
| Cover + preview gallery upload (drag sort) | P0 |
| Reviews manager (inline CRUD) | P0 |
| FAQ manager | P0 |
| Author create/link | P1 |
| Active toggle, stock, display order | P0 |

### 13.2 Landing page wizard

**Step 1 — Product:** Select or quick-create  
**Step 2 — Skin:** Gallery of 6 skins; live preview  
**Step 3 — Content:** Benefits, outcomes, audiences, FAQ override, reviews selection  
**Step 4 — Upsells & publish:** Configure upsells; slug; publish toggle

### 13.3 Upsell management

- Screen scoped to main product
- Add upsell product from tenant catalog
- Set: priority (drag), discount, display type, benefit_bn, default_selected
- Validation feedback for stock/inactive/circular rules
- Preview panel showing upsell section

### 13.4 Orders

- List: filter by status, date, phone search
- Detail: main + upsell line breakdown, landing attribution, UTM
- Status workflow: `pending` → `confirmed` → `shipped` → `delivered` / `cancelled`

### 13.5 Settings (tenant)

- Delivery charge default
- Meta Pixel ID (extend existing `TenantMetaPixelForm`)
- WhatsApp / phone contact
- Custom domain (existing)

### 13.6 Admin UX principles

- Bengali labels for seller-facing fields
- No free-form brand hex — curated skins only
- Character count hints on mobile-critical copy (hero title ≤ 60 chars recommended)

---

## 14. Multi-tenant & isolation

### 14.1 Requirements

| Isolation type | MUST |
|----------------|------|
| Data | All queries filtered by `tenant_id` |
| Theme | Tenant default skin; per-landing override |
| Domain | `{slug}.sniporder.com` or verified custom domain |
| Products | No cross-tenant upsell references |
| Orders | Tenant admin sees only own orders |
| Analytics | Pixel ID per tenant settings |

### 14.2 Tenant assignment

- On landing create: inherit tenant `defaultSkin` unless overridden
- On category create: optional `skin_hint` pre-selects skin in wizard

### 14.3 Super-admin

- MAY view all tenants (existing role model)
- MUST NOT mix tenant data in tenant-admin UI

---

## 15. Analytics & tracking

### 15.1 Meta Pixel events

| Event | Trigger | Properties |
|-------|---------|------------|
| `ViewContent` | Landing load | `content_ids`, `content_name`, `value` |
| `AddToCart` | Upsell checked | upsell product id |
| `InitiateCheckout` | Phone field focus | `value` = current cart total |
| `Purchase` | Order created | `value`, `currency: BDT`, `num_items` |

### 15.2 Implementation

- Client: existing `LandingFunnelTracking` extended
- Server: optional CAPI stub with `fbEventId` dedup on `Order`
- Landing page views: continue `LandingPageViewEvent`

### 15.3 Admin analytics (v1 minimal)

- Orders count per landing
- Conversion: views → orders (7/30 day)
- Upsell attach rate per landing

---

## 16. Technical architecture decisions

### 16.1 Stack decision (resolved)

| Original spec | PRD decision |
|---------------|--------------|
| Laravel 12 + Livewire 3 + MySQL | **Extend existing Next.js 14 + Prisma + PostgreSQL** |

**Rationale:** Sniporder already ships multi-tenant landings, checkout, admin, and theme infrastructure. Rewriting in Laravel delays upsell and educational vertical by months with no user-visible benefit.

### 16.2 Component architecture (Next.js)

| Layer | Responsibility |
|-------|----------------|
| `educational-book-commerce` template renderer | Section layout, fixed order |
| Section components | Presentational; consume `--lp-*` tokens |
| `UpsellPanel` (client) | Selection state, carousel |
| `OrderSummary` (client) | Live totals |
| `CheckoutForm` | Extend `LandingCheckoutInline` / new inline form |
| API `POST /api/orders` | Server price verification + `OrderItem` creation |
| `src/lib/educational-theme/` | Skin registry JSON + resolver |

### 16.3 State management

- Upsell + qty + summary: React state with lifted parent or minimal client store
- Carousel: CSS scroll-snap + light React (no new heavy dependencies)

### 16.4 Proposed file locations

```
src/lib/educational-theme/          # theme.json, skins, resolver
src/lib/educational-theme/skins/    # kids-book.json, etc.
src/components/landing-builder/templates/educational-book-commerce/
src/components/landing/UpsellPanel.tsx
src/components/landing/OrderSummaryLive.tsx
src/app/api/upsells/[productId]/route.ts
prisma/schema.prisma                  # new models
```

---

## 17. User stories & acceptance criteria

### Epic E1 — Educational landing

**US-1.1** As a seller, I create a landing from the educational template so parents see a book-focused page.

- **AC:** Wizard completes in 4 steps; published page shows all P0 sections in order.
- **AC:** Default locale is Bengali.

**US-1.2** As a parent, I see price and discount clearly on mobile.

- **AC:** Hero shows ৳ offer price, strikethrough MRP, % badge when `compareAtPrice` set.
- **AC:** COD trust badge visible without scrolling on 375px viewport.

**US-1.3** As a buyer, I preview book pages before ordering.

- **AC:** ≥2 preview images swipe on mobile; tap opens zoom lightbox.

### Epic E2 — Checkout

**US-2.1** As a parent, I order with COD in under 60 seconds.

- **AC:** Form has 4 fields; phone validates BD format; submit creates order.
- **AC:** Success message shown; form cleared or disabled after submit.

**US-2.2** As a seller, I receive orders with correct totals.

- **AC:** Server recomputes total; mismatch returns 422, no order created.

### Epic E3 — Upsell (P0)

**US-3.1** As a seller, I attach related books with a discount.

- **AC:** Admin saves up to 6 upsells with priority and discount.

**US-3.2** As a parent, I add a workbook without leaving the page.

- **AC:** Checkbox adds item to summary; grand total updates <300ms.
- **AC:** Uncheck removes item.

**US-3.3** As a seller, I see upsell revenue in orders.

- **AC:** Order detail lists `main` and `upsell` rows separately.

### Epic E4 — Theme skins

**US-4.1** As a seller, I pick a skin matching my book category.

- **AC:** 6 skins in gallery; preview updates instantly.
- **AC:** Section order unchanged when switching skins.

### Epic E5 — Admin catalog

**US-5.1** As a seller, I manage reviews and FAQ without code.

- **AC:** CRUD in product edit; changes reflect on landing within 1 refresh.

### Epic E6 — Multi-tenant

**US-6.1** As platform admin, I guarantee tenant isolation.

- **AC:** Automated tests: tenant A cannot fetch tenant B products/orders via API.

---

## 18. Phased delivery plan

### Phase 0 — PRD sign-off & schema (Week 1)

- Approve this PRD
- Prisma migrations: categories, images, reviews, FAQ, author, upsells, order_items
- Seed: 1 demo tenant, 1 main book, 3 upsell products

**Exit:** Migrations deploy clean; seed data visible in admin

### Phase 1 — Catalog admin (Week 2)

- Product extensions UI
- Reviews, FAQ, author managers
- Preview image gallery

**Exit:** Seller can configure all S2–S8 content from admin

### Phase 2 — Educational template (Week 3–4)

- `educational-book-commerce` renderer (S1–S8, S11)
- Skin registry + 6 skins
- Landing wizard steps 1–3

**Exit:** Published landing renders all content sections; Lighthouse mobile ≥85

### Phase 3 — Checkout + upsell engine (Week 5–6) ★

- S9 form, UpsellPanel, OrderSummaryLive
- Pricing service + order API hardening
- Admin upsell manager (wizard step 4)

**Exit:** E2E: order with 2 upsells; correct `order_items`; pixel events fire

### Phase 4 — Mobile CRO & polish (Week 7)

- Sticky CTA, carousel polish, validation copy
- Performance pass, Bengali typography QA
- Thank-you page

**Exit:** LCP <2.5s; QA on 2 real Android devices

### Phase 5 — Launch (Week 8)

- Docs for sellers
- 2 pilot tenants onboarded
- Monitor conversion + upsell attach for 2 weeks

---

## 19. Risks, dependencies & open questions

### 19.1 Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Upsell complexity delays launch | High | Phase 3 is non-negotiable core; cut S4/S6 to P2 if needed |
| FB ad policy on urgency copy | Medium | Urgency only in S11; no false countdown timers |
| Image weight on 4G | High | WebP, CDN, `fetchpriority` on cover |
| Schema migration breaks existing landings | Medium | Dual-read paths; feature flag `educational` template |
| Stock field unused today | Low | Enforce on educational checkout first |

### 19.2 Dependencies

- Cloudinary (already used for `TenantImage`) for optimized delivery
- Meta Pixel per tenant (existing form)
- Bengali copy review (native speaker) before pilot

### 19.3 Open questions

| # | Question | Options | Recommendation |
|---|----------|---------|----------------|
| Q1 | Pre-check first upsell by default? | Yes / No / A-B test | No default check v1 (opt-in reduces perceived pressure) |
| Q2 | `Product.images[]` deprecation timeline? | Keep dual / migrate all | Dual-read for 2 releases |
| Q3 | Delivery charge: flat vs division-based? | Flat v1 / zones v2 | Flat from `SiteSettings` or tenant settings |
| Q4 | Thank-you page: separate URL or modal? | `/thank-you/[order]` / inline | Separate URL for pixel reliability |
| Q5 | Spoken English skin: English hero option? | Toggle per landing | Yes, optional `localeMix` flag |
| Q6 | Max quantity per line? | 10 / stock cap | `min(10, stock)` |

---

## 20. Appendix

### A. Glossary

| Term | Definition |
|------|------------|
| Theme family | Layout + section contract (`educational`) |
| Skin | Visual accent layer within a family |
| Upsell | Related product offered post-form-intent |
| AOV | Average order value |
| COD | Cash on delivery |
| Attach rate | % orders including ≥1 upsell |

### B. Competitive reference

- **Tutum** — educational trust, parent-focused visual language (inspiration, not clone)
- Generic BD landing builders — lack book-specific sections and upsell-at-intent

### C. Related internal docs

- [`THEME_SYSTEM_BLUEPRINT.md`](./THEME_SYSTEM_BLUEPRINT.md)
- [`CATEGORY_SKIN_ARCHITECTURE.md`](./CATEGORY_SKIN_ARCHITECTURE.md)
- [`prisma/schema.prisma`](../prisma/schema.prisma) (current models)

### D. PRD approval checklist

- [ ] Stakeholder sign-off on scope (§5) and non-goals (§3.3)
- [ ] Stack decision confirmed: extend Next.js (§16.1)
- [ ] Upsell positioned as P0 (§11)
- [ ] Open questions resolved (§19.3)
- [ ] Pilot tenant identified for Phase 5
- [ ] Bengali copy owner assigned

---

## Document summary

This PRD translates the Educational Theme specification into **shippable, testable requirements** grounded in the existing Sniporder codebase. The critical path is:

1. **Schema** for reviews, FAQ, author, upsells, and order line items
2. **Educational template** with 6 skins and fixed 11-section layout
3. **Upsell engine** immediately below the order form — the primary revenue differentiator
4. **Admin wizard** so sellers publish without engineering support

No implementation should begin until **§19.3 open questions** are resolved and **§20.D approval checklist** is signed off.
