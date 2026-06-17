import type { GA4StandardEvent } from "./types";
import { logGA4Debug } from "./debug";

type Emitter = (event: GA4StandardEvent, payload?: Record<string, unknown>) => void;

let emitter: Emitter | null = null;

export function setGA4Emitter(fn: Emitter | null): void {
  emitter = fn;
}

/**
 * Fire-and-forget GA4 events from non-provider code (checkout, drawers).
 * No-ops when `GoogleAnalyticsProvider` is not mounted or GA4 inactive.
 */
export function emitGA4(event: GA4StandardEvent, payload?: Record<string, unknown>): void {
  logGA4Debug(event, payload);
  emitter?.(event, payload);
}
