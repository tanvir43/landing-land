declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    __maslamaMetaPixelInited?: Set<string>;
  }
}

const SCRIPT_ID = "maslama-meta-fbevents";

/** Optional — Events Manager → Test events → copy code; tags browser hits for that tab. */
function readOptionalTestEventCode(): string | undefined {
  try {
    const raw = process.env.NEXT_PUBLIC_META_TEST_EVENT_CODE;
    if (typeof raw !== "string") return undefined;
    const t = raw.trim();
    if (!t || t.length > 64) return undefined;
    return t;
  } catch {
    return undefined;
  }
}

/**
 * Meta’s official bootstrap (must match Facebook’s snippet) so `fbevents.js` can
 * attach `callMethod` and flush the queue.
 */
export function injectFbqBootstrap(): void {
  if (typeof window === "undefined") return;
  const w = window as Window & { fbq?: unknown };
  if (w.fbq) return;

  const s = document.createElement("script");
  s.textContent = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;t.id='${SCRIPT_ID}';
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');`;
  document.head.appendChild(s);
}

export function initMetaPixelOnce(pixelId: string): void {
  if (typeof window === "undefined") return;
  injectFbqBootstrap();
  window.__maslamaMetaPixelInited ??= new Set<string>();
  if (window.__maslamaMetaPixelInited.has(pixelId)) return;
  const fbq = window.fbq;
  if (typeof fbq !== "function") return;
  const testEventCode = readOptionalTestEventCode();
  if (testEventCode) {
    fbq("init", pixelId, {}, { test_event_code: testEventCode });
  } else {
    fbq("init", pixelId);
  }
  window.__maslamaMetaPixelInited.add(pixelId);
}

/**
 * Queues `init` on Meta’s `fbq`; `fbevents.js` flushes the queue when loaded.
 * No extra wait loop — avoids missing `load` on cached scripts.
 */
export async function loadAndInitMetaPixel(pixelId: string): Promise<void> {
  if (typeof window === "undefined") return;
  injectFbqBootstrap();
  initMetaPixelOnce(pixelId);
}
