# Conversion Story Funnel (S3) — Implementation Architecture

**Template id:** `conversion-story-funnel`  
**Product plan:** Standard  
**Family:** Conversion Story Funnel — premium direct-response story commerce for Facebook mobile traffic.

## Conversion psychology sequence

| Chapter | `sourceKey` | Block type | Bespoke component | Rhythm |
|--------|-------------|------------|-------------------|--------|
| 1 Hook | `hero` | `hero` | `CsfHookHero` | INTENSE |
| 2 Pain | `problem-amplify` | `image-text` | `CsfProblemAmplify` | INTENSE |
| 3 Solution | `solution-reveal` | `image-text` | `CsfSolutionReveal` | CALM |
| 4 Transform | `transformation` | `comparison` | `CsfTransformationShowcase` | EMOTIONAL |
| 5 Mechanism | `trust-mechanism` | `bullet-list` | `CsfTrustMechanism` | EDUCATIONAL |
| 6 Proof | `social-proof` | `testimonials` | `CsfSocialProofLayer` | CALM |
| 7 Offer | `offer-stack` | `package-grid` | `CsfOfferStack` | DECISIVE |
| 8 Urgency | `urgency-layer` | `metrics` | `CsfUrgencyLayer` | DECISIVE |
| 9 Checkout | `checkout` | `checkout` | `CsfSecureCheckout` | SECURE |

Flow: **PAIN → DESIRE → TRUST → SOLUTION → PROOF → OFFER → URGENCY → CHECKOUT**

## Visual identity

- Default theme: deep navy primary (`#1a1a2e`), warm conversion accent (`#c45c26`), serif display for emotional headlines.
- Category skins reinterpret verticals through conversion psychology (`csfConversionSurfaces` in `landing-category-skins.ts`).
- Section shells alternate `intense | canvas | emotional | educational | veil | decisive | secure` — not flat white stacks.

## Media slots

| Slot | Usage |
|------|--------|
| `csf.hero.hook` | Emotional hook masthead |
| `csf.problem.visual` | Problem amplification |
| `csf.solution.product` | Solution reveal product hero |
| `csf.mechanism.visual` | Reserved for future mechanism collage |
| `commerce.packageCard` | Offer stack cards |
| `commerce.socialProof` | Testimonial photos |

## Mobile conversion

- `CsfConversionRail` — sticky bottom bar after ~42% scroll (no countdown).
- `LandingPageView` adds footer safe-area padding for this template.
- Primary CTAs: hero → checkout; solution section → checkout; rail → checkout.

## Anti-patterns (do not)

- Feature-grid repetition, equal-weight cards, scammy countdown timers, full-bleed red urgency floods.
- Reusing S1 authority table or S2 editorial-only pacing without problem-solution arc.
- Identical CTA copy in every section.

## Files

- Catalog: `src/lib/landing-templates/catalog/conversion-story-funnel.ts`
- Renderer: `src/components/landing-builder/templates/conversion-story-funnel/`
- Registry: `bespokeRenderers["conversion-story-funnel"]`
