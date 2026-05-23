# BD Trusted Brand Story Commerce — Premium flagship implementation

**Template id:** `bd-trusted-brand-story-commerce`  
**Namespace:** TBS (`Tbs*`, `tbs-*`)  
**Product plan:** Premium  
**Renderer:** `BdTrustedBrandStoryCommerceRenderer`

## Emotional scroll arc

INTRODUCE → PROVE → SHOW → REASSURE → CONVERT

*এরা আসল ব্র্যান্ড · এরা প্রফেশনাল · এদের কাছ থেকে অর্ডার করা নিরাপদ*

## sourceKey contract

| Order | type | sourceKey | Component |
|------:|------|-----------|-----------|
| 1 | `logo-strip` | `trust-topbar` | `TbsTrustTopbar` |
| 2 | `hero` | `hero` | `TbsBrandHero` |
| 3 | `image-text` | `brand-story` | `TbsBrandStory` |
| 4 | `package-grid` | `product-showcase` | `TbsProductShowcase` |
| 5 | `feature-grid` | `why-trust` | `TbsWhyTrust` |
| 6 | `testimonials` | `customer-reviews` | `TbsReviewShowcase` |
| 7 | `metrics` | `quality-guarantee` | `TbsQualityGuarantee` |
| 8 | `checkout` | `checkout` | `TbsOrderTerminal` |
| — | — | — | `TbsStickyTrustRail` |

## Surface alternation (`TbsSectionShell`)

| Section | Tone |
|---------|------|
| Hero | custom parchment `#FEFCE8` |
| Brand story | `cream` |
| Product showcase | `parchment` |
| Why trust | `linen` |
| Reviews | `leaf` |
| Quality guarantee | `meadow` (calm green — no urgency ping) |
| Checkout | `sanctuary` |

## Color tokens (local `tbs-layout.ts`)

| Role | Hex |
|------|-----|
| Primary green | `#166534` / `#14532D` |
| Warm parchment | `#FEFCE8` |
| Warm cream | `#FFF7ED` |
| Accent amber | `#F59E0B` / `#EA580C` |
| Text charcoal | `#1C1917` |

## Media slots

- `tbs.hero.product` — 4∶5 trust hero
- `tbs.story.figure` — 5∶6 brand story
- `tbs.showcase.card` — 4∶5 pack rail
- `tbs.proof.review` — 4∶3 messenger proof

## Mobile

- `TbsStickyTrustRail` — reveals after **42%** scroll, soft parchment chrome
- `LandingPageView` `stickyMobileFooterPad` includes this template id

## Differentiation

| vs FSP | vs BOCE |
|--------|---------|
| No flash countdown / red urgency | Less harvest scarcity; more brand story |
| Trust-first warm rhythm | Same green family; TBS = story + authenticity |

## Anti-patterns

- Flash-sale countdown strips
- Fake “X people ordering now” pulses
- Aggressive red CTA spam
- Generic 4-icon SaaS grids without emotional copy

## QA checklist

- [ ] `getTemplateById("bd-trusted-brand-story-commerce")` resolves
- [ ] Premium lock for non-unlocked tenants
- [ ] EN ↔ BN translate by `sourceKey`
- [ ] Sticky rail + footer pad on mobile
- [ ] Checkout uses shared `CheckoutBlock`
