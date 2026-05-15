import type { MetaCapiStandardEvent } from "./send-conversion-event";
import { readMetaPixelCookies } from "./client-pixel-cookies";

export type PostMetaConversionFromBrowserInput = {
  landingPageId: string;
  eventName: MetaCapiStandardEvent;
  /** Must match browser `fbq(..., { eventID })` (same string). */
  eventId: string;
  email?: string;
  phone?: string;
  value?: number;
  currency?: string;
  contentIds?: string[];
  numItems?: number;
  contentName?: string;
  eventSourceUrl?: string;
};

/**
 * Public landing → server Conversions API. Token stays on the server; body only identifies the landing + user hashes server-side.
 */
export async function postMetaConversionFromBrowser(
  input: PostMetaConversionFromBrowserInput,
): Promise<void> {
  if (typeof window === "undefined") return;
  const cookies = readMetaPixelCookies();
  try {
    const res = await fetch("/api/meta/conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        ...cookies,
        eventSourceUrl: input.eventSourceUrl ?? window.location.href,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let parsed: unknown;
      try {
        parsed = text ? JSON.parse(text) : null;
      } catch {
        parsed = null;
      }
      const reason =
        parsed && typeof parsed === "object" && parsed !== null && "reason" in parsed
          ? String((parsed as { reason: unknown }).reason)
          : res.statusText;
      console.warn("[maslama] /api/meta/conversions failed:", res.status, reason, text.slice(0, 400));
    }
  } catch {
    // non-blocking
  }
}
