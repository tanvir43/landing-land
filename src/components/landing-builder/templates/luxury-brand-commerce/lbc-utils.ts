import type { LandingThemeLocale } from "@/lib/landing-blocks";

export function lbcLeadingVar(locale: LandingThemeLocale): string | number {
  return locale === "bn" ? 1.55 : 1.65;
}

export function lbcPreferCompactLayout(previewViewport?: "mobile" | "desktop"): boolean {
  return previewViewport === "mobile";
}

export function lbcCheckoutHref(checkoutAnchorId: string | null): string {
  return checkoutAnchorId ? `#checkout-${checkoutAnchorId}` : "#lp-checkout";
}

export function lbcDefaultHeroCta(locale: LandingThemeLocale): {
  primary: string;
  secondary: string;
} {
  return locale === "bn"
    ? { primary: "কালেকশনে প্রবেশ", secondary: "আমাদের দর্শন" }
    : { primary: "Enter the collection", secondary: "Our philosophy" };
}

export function lbcPhilosophyEyebrow(locale: LandingThemeLocale): string {
  return locale === "bn" ? "ব্র্যান্ড দর্শন" : "Brand philosophy";
}

export function lbcSplitBody(body: string): { lead: string; rest: string } {
  const parts = body.split(/\n\n+/);
  if (parts.length <= 1) return { lead: body.trim(), rest: "" };
  return { lead: parts[0]!.trim(), rest: parts.slice(1).join("\n\n").trim() };
}

export function lbcChapterLabel(locale: LandingThemeLocale, n: number): string {
  const pad = String(n).padStart(2, "0");
  return locale === "bn" ? `অধ্যায় ${pad}` : `Chapter ${pad}`;
}

export function lbcParseOfferBody(body: string): {
  detail: string | null;
  price: string | null;
  note: string | null;
} {
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let detail: string | null = null;
  let price: string | null = null;
  let note: string | null = null;
  for (const line of lines) {
    if (/[৳$]|^from\s/i.test(line) || /^৳/.test(line)) {
      price = line;
    } else if (!detail) {
      detail = line;
    } else if (!note) {
      note = line;
    }
  }
  return { detail, price, note };
}
