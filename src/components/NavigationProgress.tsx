"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

const SAFETY_TIMEOUT_MS = 12_000;

function isInternalAppNavigation(anchor: HTMLAnchorElement, event: MouseEvent): boolean {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;

  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    return false;
  }

  return true;
}

/**
 * Shows a top progress bar + spinner as soon as an in-app link is clicked,
 * until the route pathname changes (soft navigation in the App Router).
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const startPending = useCallback(() => {
    setPending(true);
    clearSafetyTimer();
    safetyTimerRef.current = setTimeout(() => setPending(false), SAFETY_TIMEOUT_MS);
  }, [clearSafetyTimer]);

  useEffect(() => {
    setPending(false);
    clearSafetyTimer();
  }, [pathname, clearSafetyTimer]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isInternalAppNavigation(anchor, event)) return;
      startPending();
    }

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearSafetyTimer();
    };
  }, [startPending, clearSafetyTimer]);

  if (!pending) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100]" aria-live="polite" aria-busy="true">
      <div className="relative h-0.5 w-full overflow-hidden bg-emerald-900/10">
        <div className="so-nav-progress-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-emerald-600" />
      </div>
      <div className="absolute right-4 top-3 flex items-center gap-2 rounded-full border border-neutral-200/80 bg-white/95 px-3 py-1.5 text-xs font-semibold text-neutral-700 shadow-lg backdrop-blur-sm sm:top-4">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-700" aria-hidden />
        Loading…
      </div>
    </div>
  );
}
