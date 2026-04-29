import type { Metadata } from "next";
import { V0StyleLanding } from "@/components/showcase/V0StyleLanding";

export const metadata: Metadata = {
  title: "Sniporder — v0-style landing",
  description:
    "Dark, gradient-forward marketing page in the style common to v0 outputs — Sniporder multi-tenant commerce.",
};

export default function V0LandingPage() {
  return <V0StyleLanding />;
}
