declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __maslamaGaInited?: Set<string>;
  }
}

const GTAG_SRC_PREFIX = "https://www.googletagmanager.com/gtag/js?id=";

function ensureDataLayer(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  }
}

function scriptAlreadyLoaded(measurementId: string): boolean {
  if (typeof document === "undefined") return false;
  const expected = `${GTAG_SRC_PREFIX}${measurementId}`;
  return Boolean(document.querySelector(`script[src="${expected}"]`));
}

function injectGtagScript(measurementId: string): void {
  if (typeof document === "undefined") return;
  if (scriptAlreadyLoaded(measurementId)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `${GTAG_SRC_PREFIX}${measurementId}`;
  document.head.appendChild(s);
}

/**
 * Idempotent GA4 bootstrap: loads `gtag.js` once per measurement id and configures
 * with `send_page_view: false` so funnel page views are tracked exactly once via
 * the shared landing tracking layer.
 */
export function loadAndInitGA4(measurementId: string): void {
  if (typeof window === "undefined") return;
  ensureDataLayer();
  injectGtagScript(measurementId);
  window.__maslamaGaInited ??= new Set<string>();
  if (window.__maslamaGaInited.has(measurementId)) return;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return;
  gtag("js", new Date());
  gtag("config", measurementId, { send_page_view: false });
  window.__maslamaGaInited.add(measurementId);
}
