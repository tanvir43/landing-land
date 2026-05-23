# BD Video Sales Funnel Elite — Premium implementation

**Template id:** `bd-video-sales-funnel-elite`  
**Namespace:** VSF (`Vsf*` components, `vsf-*` tokens)  
**Product plan:** Premium  
**Renderer:** `BdVideoSalesFunnelEliteRenderer`  
**Path:** `src/components/landing-builder/templates/bd-video-sales-funnel-elite/`

## Emotional scroll arc

**HOOK (video) → DEMONSTRATE → PROVE → SIMPLIFY → CONVERT**

Visitor feel: *ভিডিওতে যা দেখলাম এখানেও সেটাই · এখন অর্ডার করাই ভালো*

---

## 1. Visual identity

| Layer | Spec |
|-------|------|
| **Mood** | Video-native · cinematic dark · high-scroll momentum · mobile thumb-zone |
| **Surfaces** | `#111827` / `#1E293B` cinematic + `#F8FAFC` canvas bands |
| **Energy** | `#F97316` primary CTA · `#EF4444` play/urgency · `#FACC15` offer ink · `#38BDF8` gadget/reel accent |
| **Typography** | `font-display` extrabold/black · `tabular-nums` pricing · compact BN line-height via `vsfLeadingVar` |
| **Anti-patterns** | SaaS grey UI · editorial luxury whitespace · generic Shopify grids · thin editorial type |

**Theme seed:** `primary: #F97316`, `accent: #38BDF8`, `bgStyle: light`, `defaultLocale: bn`.

---

## 2. Composition system

| Technique | Implementation |
|-----------|----------------|
| **Video-first hero** | `VsfHeroMedia` — 9∶16 mobile / 16∶10 desktop slot `vsf.hero.video` |
| **Tap-to-play** | Poster (`bannerUrl`) until tap; `vsfEmbedWithAutoplay` adds mute+playsinline (no load autoplay) |
| **Floating CTA** | Mobile hero: orange CTA over video frame |
| **Problem→solution** | `VsfProblemSolution` merges `problem-pain` + `solution-win` image-text blocks |
| **Demo rail** | `VsfDemoShowcase` horizontal snap + desktop grid |
| **Reel proof** | `VsfProofReels` 9∶16 + 4∶3 alternating tiles |
| **Mechanism strips** | `VsfWhyWorks` numbered bullet-list (not icon grid) |
| **Sticky rail** | `VsfStickyRail` @ 22% scroll, video-offer countdown |

---

## 3. Renderer routing

| sourceKey | Block type | Component |
|-----------|------------|-----------|
| `video-topbar` | logo-strip | `VsfTopbar` |
| `hero` | hero | `VsfVideoHero` |
| `problem-pain` | image-text | `VsfProblemSolution` (+ `solution-win`) |
| `solution-win` | image-text | *(merged — skipped in map)* |
| `demo-showcase` | package-grid | `VsfDemoShowcase` |
| `why-works` | bullet-list | `VsfWhyWorks` |
| `customer-proof` | testimonials | `VsfProofReels` |
| `offer-urgency` | metrics | `VsfOfferUrgency` |
| `checkout` | checkout | `VsfOrderTerminal` |
| `last-push` | cta | `VsfLastPush` |

Registration: `registry.ts` · catalog: `catalog/bd-video-sales-funnel-elite.ts` · gallery: top of `ALL_TEMPLATES`.

---

## 4. Media slots (`landing-media-slots.ts`)

- `vsf.hero.video` — reel/cinematic hero
- `vsf.problem.before` / `vsf.problem.after` — asymmetric story frames
- `vsf.demo.card` — swipe demo steps
- `vsf.proof.reel` / `vsf.proof.review` — social proof density

Always use `LandingMediaSlot` — never raw `<img>` with ad-hoc aspect ratios.

---

## 5. Mobile behavior

- `LandingPageView` `stickyMobileFooterPad` includes `bd-video-sales-funnel-elite`
- `vsfCheckoutBottomMobile` on checkout terminal
- Hero: media column first on mobile (ad continuation)
- Sticky rail hidden on `previewViewport === "desktop"`

---

## 6. Tenant setup checklist

1. Hero: upload **1080×1920** poster + enable **Product video** (YouTube/Vimeo URL from ad).
2. Problem/solution: before/after photos matching ad frames.
3. Demo rail: one image per step (unbox → use → result).
4. Reviews: vertical reel stills or messenger screenshots.
5. Product + COD settings in store settings (unchanged platform flow).

---

## 7. File map

```
bd-video-sales-funnel-elite/
  BdVideoSalesFunnelEliteRenderer.tsx
  VsfTopbar.tsx
  VsfVideoHero.tsx
  VsfHeroMedia.tsx
  VsfProblemSolution.tsx
  VsfDemoShowcase.tsx
  VsfWhyWorks.tsx
  VsfProofReels.tsx
  VsfOfferUrgency.tsx
  VsfOrderTerminal.tsx
  VsfLastPush.tsx
  VsfStickyRail.tsx
  VsfSectionShell.tsx
  vsf-layout.ts
  vsf-utils.ts
```
