# Luxury Brand Commerce — Premium flagship implementation

**Template id:** `luxury-brand-commerce`  
**Product plan:** Premium  
**Tier:** `premium` (unlock gate)  
**Category:** `store-campaign`  
**Renderer:** `LuxuryBrandCommerceRenderer` (`src/components/landing-builder/templates/luxury-brand-commerce/`)

## Emotional scroll arc

DISCOVERY → DESIRE → TRUST → ATMOSPHERE → PRODUCT ADMIRATION → PREMIUM OFFER → CONFIDENCE → CHECKOUT

## sourceKey contract

| Order | type | sourceKey | Bespoke component |
|------:|------|-----------|-------------------|
| 1 | `hero` | `hero` | `LbcCinematicHero` |
| 2 | `image-text` | `brand-philosophy` | `LbcBrandPhilosophy` |
| 3 | `package-grid` | `product-showcase` | `LbcProductShowcase` |
| 4 | `image-text` | `signature-experience` | `LbcSignatureExperience` |
| 5 | `feature-grid` | `craftsmanship` | `LbcCraftsmanship` |
| 6 | `testimonials` | `editorial-proof` | `LbcEditorialProof` |
| 7 | `package-grid` | `collection-offer` | `LbcCollectionOffer` |
| 8 | `checkout` | `checkout` | `LbcEliteCheckout` |
| 9 | `cta` | `atelier-close` | `LbcAtelierClose` |

Anchors: `#lp-{sourceKey}` via `wrapLpScrollAnchor`. Hero secondary CTA → `#lp-brand-philosophy`.

## Category skins

Supported via `commerceCategorySkin` on create. Four **premium luxury** verticals in `landing-category-skins.ts` (`LBC_LUXURY_VERTICAL`):

- **organic-food-grocery** — earthy dark atelier, warm gold accent, serif
- **electronics-gadgets** — graphite futuristic dark, metallic accent, sans
- **fashion** — editorial light monochrome, gold accent, serif
- **garments** — elevated street luxury dark, rose accent, sans

## Surface alternation (`LbcSectionShell`)

| Section | Tone |
|---------|------|
| Hero | full-bleed (no shell) |
| Brand philosophy | `veil` + breath |
| Product showcase | `canvas` + bleed |
| Signature experience | `atelier` + breath |
| Craftsmanship | `noir` |
| Editorial proof | `glow` + breath |
| Collection offer | `veil` + breath |
| Checkout | `secure` + breath |
| Atelier close | `canvas` compact |

## Mobile

- `LbcAtelierRail` — fixed bottom CTA (hidden `md+`)
- `LandingPageView` `stickyMobileFooterPad` includes this template id

## Anti-patterns (do not regress)

- Centered stock ecommerce hero
- Equal-weight card grids
- Loud marketplace colors / neon
- Aggressive urgency strips
- SaaS dashboard density

## QA checklist

- [ ] `getTemplateById("luxury-brand-commerce")` resolves; appears first in catalog
- [ ] EN ↔ BN translate pairs by `sourceKey` + `type`
- [ ] Category skin merge on `POST /api/landing-pages`
- [ ] Checkout/cart shared with `CheckoutBlock`
- [ ] Mobile rail clears footer (`stickyMobileFooterPad`)
