"use client";

import { ShoppingBag } from "lucide-react";

export function TemplateOrderCtaButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 animate-[template-order-pulse_2.2s_ease-in-out_infinite] items-center gap-2.5 rounded-full bg-gradient-to-r from-orange-500 via-red-500 to-rose-600 px-6 py-3.5 text-base font-extrabold uppercase tracking-wide text-white shadow-[0_12px_40px_-8px_rgba(239,68,68,0.65)] ring-4 ring-white/90 transition hover:scale-[1.03] hover:shadow-[0_16px_48px_-8px_rgba(239,68,68,0.75)] active:scale-[0.98] sm:px-8 sm:text-lg"
    >
      <ShoppingBag className="h-5 w-5 shrink-0" strokeWidth={2.5} />
      আমি order করতে চাই
    </button>
  );
}
