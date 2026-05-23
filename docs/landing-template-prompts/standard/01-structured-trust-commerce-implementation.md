# Structured Trust Commerce — implementation notes

## Renderer

- **Path:** `src/components/landing-builder/templates/structured-trust-commerce/`
- **Entry:** `StructuredTrustCommerceRenderer.tsx` — dispatches on `(block.type, block.sourceKey)`; falls back to `renderGenericBlock`.
- **Registry:** `src/components/landing-builder/templates/registry.ts` → `"structured-trust-commerce"`.

## Layout tokens

- `stc-layout.ts` — `stcGutter`, `stcMax`, `stcSectionY`, `stcSectionYCompact`, `stcFrame`.
- `StcSectionShell.tsx` — tones: `canvas` | `panel` | `band`.

## Anchors

Bespoke sections use `wrapLpScrollAnchor` so `#lp-product-proof`, `#lp-checkout-*`, etc. work with section nav.

## Sticky rail + footer padding

- `StcConfidenceRail` — mobile `< md`, mirrors scroll threshold pattern from MFC.
- `LandingPageView` — `stickyMobileFooterPad` includes `structured-trust-commerce` so footer clears the rail.

## Catalog

- `src/lib/landing-templates/catalog/structured-trust-commerce.ts`
- Registered in `src/lib/landing-templates/index.ts` (append-only).
- `src/lib/landing-templates/product-plan.ts` maps id → `standard`.

## Admin

- Hero callout: `LandingPageEditor.tsx` (with MFC / FDF / SLTR).
- Upload hints: `src/lib/landing-image-upload-guidance.ts`.
- Plan catalog chip: `TemplatePlanCatalog.tsx` includes this id under Standard.

## QA checklist

- [ ] New page from template; EN/BN locale; translate round-trip preserves `sourceKey`.
- [ ] Hero primary → `#checkout-{id}`; secondary → `#lp-product-proof`.
- [ ] Sticky rail visible on mobile scroll; footer not obscured.
- [ ] Optional category skin: four verticals appear in template picker when supported.
