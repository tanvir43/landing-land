import type { Metadata } from "next";
import { ShowcaseLanding } from "@/components/showcase/ShowcaseLanding";

export const metadata: Metadata = {
  title: "Sniporder — Launch high-converting storefronts for your brand",
  description:
    "Sniporder is a multi-tenant commerce platform: build beautiful product landings, capture orders and leads, and manage every tenant from one admin.",
};

export default function HomePage() {
  return <ShowcaseLanding />;
}
