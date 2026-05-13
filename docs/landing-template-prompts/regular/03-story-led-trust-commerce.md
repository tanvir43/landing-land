# Story-Led Trust Commerce (R3)

**Template id:** `story-led-trust-commerce`  
**Audience:** Bangladeshi F‑commerce sellers of premium food, mango, honey, shutki, homemade, organic, and handcrafted goods.

## Positioning vs R1 / R2

| | R1 Minimal Fast Commerce | R2 Flash Deal Funnel | R3 Story-Led Trust Commerce |
|--|---------------------------|----------------------|------------------------------|
| Pace | Fast scan, rail SKUs | Promo urgency, bundles | Slow read, chapter pacing |
| Layout | Compact asymmetric commerce | Funnel rails, comparison | Editorial / documentary |
| Trust | Metrics rail | Verified-buyer energy | Origin copy, sourcing lines, journal proof |
| CTA | Sticky order bar | Loud checkout frame | Single hero CTA + calm checkout + WhatsApp close |

## Visual identity (summary)

- **Surfaces:** warm paper (`--lp-bg`), mist alt (`--lp-surface-alt`), soft surface for checkout.
- **Ink:** charcoal-warm primary `#3f3a36`; body from theme tokens.
- **Accent:** restrained earth `#8b7355` (rules, underlines, quote tint) — no neon, no hard gradients on sections.
- **Type:** `fontDisplay: "serif"` for headline/display rhythm; body follows page locale (`--lp-font-sans-bn` / `--lp-leading-bn` on Bengali pages).
- **Imagery:** `sltr.hero.masthead` (4∶5), `commerce.editorial.split` (origin), alternating `sltr.showcase.panorama` (16∶10) and `commerce.packageCard` (4∶5).

## Required sections → blocks (`sourceKey`)

1. Editorial hero — `hero`  
2. Origin / trust story — `image-text` + `origin`  
3. Ingredient / sourcing — `bullet-list` + `sourcing`  
4. Product showcase — `package-grid` + `showcase`  
5. Authenticity proof — `metrics` + `proof`  
6. Customer reactions — `testimonials` + `reactions`  
7. Calm checkout — `checkout` + `checkout`  
8. Final reassurance — `cta` + `reassurance` (WhatsApp-forward; links to `#checkout-{id}` as secondary)

## CTA psychology

- **Hero:** primary → checkout anchor; secondary → `#lp-showcase` (browse, don’t buy yet).
- **Closing:** primary → WhatsApp; secondary → checkout anchor (return to form).

## Production notes

- Renderer: `StoryLedTrustCommerceRenderer` + `src/components/landing-builder/templates/story-led-trust-commerce/*`.
- Catalog: `src/lib/landing-templates/catalog/story-led-trust-commerce.ts`.
- Registry: `bespokeRenderers["story-led-trust-commerce"]`.
- **Append-only:** new template added after existing ids in `ALL_TEMPLATES`; `product-plan` maps id → `regular`.

See [03-story-led-trust-commerce-implementation.md](./03-story-led-trust-commerce-implementation.md) for composition, mobile behaviour, and extension points.
