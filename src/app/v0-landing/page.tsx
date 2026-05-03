import type { Metadata } from "next";
import { V0StyleLanding } from "@/components/showcase/V0StyleLanding";
import { getShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";

export const metadata: Metadata = {
  title: "Sniporder — v0-style landing",
  description:
    "Dark, gradient-forward marketing page in the style common to v0 outputs — Sniporder multi-tenant commerce.",
};

export default async function V0LandingPage() {
  const featured = await getShowcaseFeaturedPublicConfig();
  return <V0StyleLanding featured={featured} />;
}
