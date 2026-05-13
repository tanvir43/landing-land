import type { MetaStandardEvent } from "./types";

type Emitter = (event: MetaStandardEvent, payload?: Record<string, unknown>) => void;

let emitter: Emitter | null = null;

export function setMetaPixelEmitter(fn: Emitter | null): void {
  emitter = fn;
}

/**
 * Fire-and-forget Meta events from non-hook code (checkout, drawers).
 * No-ops when the landing `MetaPixelProvider` is not mounted or pixel inactive.
 */
export function emitMetaPixel(event: MetaStandardEvent, payload?: Record<string, unknown>): void {
  emitter?.(event, payload);
}
