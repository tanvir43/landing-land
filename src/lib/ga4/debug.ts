/** Development-only GA4 event logging for QA. */
export function logGA4Debug(event: string, payload?: Record<string, unknown>): void {
  if (process.env.NODE_ENV !== "development") return;
  if (typeof console === "undefined") return;
  console.log("[GA4]", event, payload ?? {});
}
