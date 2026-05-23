# Structured Trust Commerce (Standard S1)

**Template id:** `structured-trust-commerce`  
**Plan:** Standard (`productPlan: "standard"`)  
**Category:** `store-campaign`

## Positioning

- **Vs Regular (R1–R3):** less impulse/urgency; more **authority, proof, and order confidence**.
- **Vs Story-Led (R3):** less long-form narrative; more **structured commercial trust** (metrics, credentials, comparison, FAQ, framed checkout).

## Visual identity

- **Default palette:** deep forest primary `#1e4d3a`, restrained gold accent `#c4a574`, light `bgStyle`, **sans** display.
- **Surfaces:** framed panels (`stcFrame`), band for metrics, double-border checkout.
- **Motion:** minimal; sticky rail uses short ease (no countdown).

## Section choreography (`sourceKey`)

| Order | type | sourceKey |
|-------|------|-----------|
| 1 | hero | hero |
| 2 | metrics | trust-metrics |
| 3 | logo-strip | credentials |
| 4 | package-grid | product-proof |
| 5 | testimonials | testimonials |
| 6 | comparison | proof-compare |
| 7 | faq | reassurance-faq |
| 8 | checkout | checkout |
| 9 | cta | trust-close |

## Media slots

- `stc.hero.product` — 4∶5 authority product frame.
- `stc.hero.band` — optional 21∶9 band when hero `imageSectionEnabled` + `imageSectionUrl`.
- `stc.proof.figure` — 1∶1 product proof cards.

## Category skins

Same four verticals as R1–R3 (`organic-food-grocery`, `electronics-gadgets`, `fashion`, `garments`); S1 always uses **sans** display (unlike R3 organic/fashion serif override).
