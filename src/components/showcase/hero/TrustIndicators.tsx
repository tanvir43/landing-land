import { Check } from "lucide-react";

import styles from "../ShowcaseHero.module.css";

const DEFAULT_ITEMS = ["No Coding", "Ready Templates", "Bangladesh Friendly"] as const;

export function TrustIndicators({
  items = DEFAULT_ITEMS,
  className = "",
}: {
  items?: readonly string[];
  className?: string;
}) {
  return (
    <ul
      className={`mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-11 ${styles.enterDelay3} ${className}`}
    >
      {items.map((item) => (
        <li key={item} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700">
          <Check
            className="h-[18px] w-[18px] shrink-0 text-[#059669]"
            strokeWidth={2.5}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
