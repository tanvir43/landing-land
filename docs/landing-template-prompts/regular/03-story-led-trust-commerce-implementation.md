# Story-Led Trust Commerce — implementation architecture

## 1. Composition system

- **12-column mental model** on `md+` for hero, origin chapter, and showcase rows; gutters from `sltr-layout.ts` (`sltrGutter`, `sltrMax`).
- **Asymmetry:** hero image uses `md:translate-x-*` / `md:-translate-y-*` nudges; odd showcase rows place the figure `col-start-6` with copy `col-start-1` on the same row.

## 2. Layout rhythm

- **Section shell:** `SltrSectionShell` alternates tones `paper` | `mist` | `warm` per section type (not strict alternation by index — tuned per component).
- **Vertical scale:** default `py-14 sm:py-16 md:py-24`; compact variant for sourcing list.

## 3. Mobile behaviour

- Hero stacks type → masthead; CTA column stays full-width with comfortable tap targets (`min-h-[48px]`).
- Showcase: single column; alternating wide/portrait slots still apply for upload guidance.
- Reactions: quote + figure stack; when a review image exists, body appears under the image (typographic trust preserved on small screens).

## 4. Renderer architecture

- **`StoryLedTrustCommerceRenderer`** dispatches by `block.type` + `sourceKey`; unknown blocks fall through to `renderGenericBlock` so merchants can append FAQ, nav, etc.
- **Anchors:** bespoke sections use `wrapLpScrollAnchor` for deep links (`#lp-showcase`, `#lp-origin`, …).

## 5. Tailwind strategy

- Utility-first; theme via existing CSS variables (`--lp-*`) from `landingThemeStyle`.
- No local `@apply` layers; bespoke components colocate class strings.
- Borders use `border-[var(--lp-border)]` with opacity modifiers where a hairline is intended.

## 6. Visual signature tokens

- **Chapter label:** uppercase `font-display` micro label + `০১`-style index for Bengali chapter 0–2.
- **Sourcing list:** numbered rows with `divide-y` — not icon bullets.
- **Proof:** `<dl>` journal rows — value as `dt`, explanation as `dd`.
- **Closing:** flat `bg-[var(--lp-surface-alt)]` — explicitly **not** the gradient `CtaBlock` shell.

## 7. Media slots (`landing-media-slots.ts`)

| Slot | Use |
|------|-----|
| `sltr.hero.masthead` | Hero portrait beside editorial headline |
| `sltr.showcase.panorama` | Even-index showcase figures (16∶10) |
| `commerce.editorial.split` | Origin `image-text` |
| `commerce.packageCard` | Odd-index showcase figures |
| `commerce.socialProof` | Optional testimonial screenshot |

## 8. Typography strategy

- Display: serif stack via theme `fontDisplay: "serif"` on headings / labels marked `font-display`.
- Body: shell still sets `fontFamily` from `LandingPage.locale` for Bengali-safe paragraphs.

## 9. Extension / ops

- **Translate:** relies on stable `sourceKey` pairing like other templates (`cloneTemplateBlocks` + translate route unchanged).
- **Editor hints:** `LandingPageEditor` hero callout extended for this `templateId`; `landing-image-upload-guidance.ts` documents masthead, origin, showcase, and testimonial crops.

## 10. QA checklist

- [ ] Create page from template in admin; switch EN/BN; translate round-trip.
- [ ] Hero CTA + secondary scroll to checkout / showcase.
- [ ] Checkout drawer/inline parity with shared `CheckoutBlock`.
- [ ] Closing WhatsApp link opens `wa.me` with tenant number.
- [ ] Lighthouse: no layout shift from placeholder → uploaded hero on slow 3G (images use `LandingMediaSlot` + priority on hero).
