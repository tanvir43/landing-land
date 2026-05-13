import { emitMetaPixel } from "./emit-meta-pixel";
import type { MetaStandardEvent } from "./types";

/** Stable name for non-React call sites; forwards to the active pixel emitter when mounted. */
export function trackMetaEvent(event: MetaStandardEvent, payload?: Record<string, unknown>): void {
  emitMetaPixel(event, payload);
}
