import type { Metadata } from "next";
import {
  Fraunces,
  Inter,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
} from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

/**
 * Locale-aware font registration (Phase 1 of the SaaS template pack).
 *
 * We expose two pairs of CSS variables at the `<html>` level:
 *
 * - `--font-sans-en` / `--font-sans-bn`: the primary body/sans stack per
 *   locale. Landing-page bespoke renderers pick one of these on the page
 *   shell based on the page's `locale` so Bengali pages get a font with
 *   proper conjunct support without polluting English pages, and vice
 *   versa. Surfaced to template code as `--lp-font-sans-en` /
 *   `--lp-font-sans-bn` by `landingThemeStyle`.
 *
 * - `--font-display-en` / `--font-display-bn`: matching display/heading
 *   stack used when a theme opts into `fontDisplay: "serif"`.
 *
 * `--font-noto` and `--font-bengali` are kept as legacy aliases in
 * `globals.css` so `tailwind.config.ts`'s `font-sans` / `font-bengali`
 * utilities and every existing `font-bengali`-classed block keep
 * rendering byte-for-byte identical.
 */
const sansEn = Inter({
  subsets: ["latin"],
  variable: "--font-sans-en",
  display: "swap",
});

const sansBn = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-sans-bn",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const displayEn = Fraunces({
  subsets: ["latin"],
  variable: "--font-display-en",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const displayBn = Noto_Serif_Bengali({
  subsets: ["bengali"],
  variable: "--font-display-bn",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sniporder — Multi-tenant commerce for modern brands",
    template: "%s | Sniporder",
  },
  description:
    "Sniporder is a multi-tenant commerce platform: build beautiful product landings, capture orders and leads, and manage every tenant from one admin.",
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${sansEn.variable} ${sansBn.variable} ${displayEn.variable} ${displayBn.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
