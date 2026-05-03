import type { Metadata } from "next";
import { ShowcaseLanding } from "@/components/showcase/ShowcaseLanding";
import { getShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";

export const metadata: Metadata = {
  title: "Sniporder — Launch high-converting storefronts for your brand",
  description:
    "Sniporder is a multi-tenant commerce platform: build beautiful product landings, capture orders and leads, and manage every tenant from one admin.",
};

export default async function HomePage() {
  const featured = await getShowcaseFeaturedPublicConfig();
  return <ShowcaseLanding featured={featured} />;
}
