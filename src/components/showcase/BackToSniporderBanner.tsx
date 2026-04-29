import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export function BackToSniporderBanner() {
  return (
    <div className="border-b border-emerald-900/10 bg-emerald-950 text-emerald-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-700 to-emerald-500 text-white">
            <Sparkles className="h-3 w-3" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">Sniporder</span>
          <span className="hidden text-xs text-emerald-200/80 sm:inline">
            · viewing a live tenant storefront
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sniporder
        </Link>
      </div>
    </div>
  );
}
