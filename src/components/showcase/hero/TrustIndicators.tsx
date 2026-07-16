"use client";

import { Check } from "lucide-react";

import {
  MarketingAddButton,
  MarketingRemoveChipButton,
} from "@/components/showcase/edit/MarketingSectionChrome";
import { useMarketingEdit } from "@/components/showcase/edit/MarketingEditContext";

import styles from "../ShowcaseHero.module.css";

export function TrustIndicators({
  items,
  className = "",
}: {
  items: string[];
  className?: string;
}) {
  const edit = useMarketingEdit();

  return (
    <div className={`mt-10 sm:mt-11 ${styles.enterDelay3} ${className}`}>
      <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {items.map((item, index) => (
          <li
            key={`${index}-${item.slice(0, 12)}`}
            className="group/mkt-item relative inline-flex items-center gap-2 text-sm font-medium text-neutral-700"
          >
            <MarketingRemoveChipButton
              label="Remove badge"
              onClick={() => edit?.removeTrustItem(index)}
            />
            <Check
              className="h-[18px] w-[18px] shrink-0 text-[#059669]"
              strokeWidth={2.5}
              aria-hidden
            />
            {edit ? (
              <span
                contentEditable
                suppressContentEditableWarning
                data-lp-editable
                className="outline-none"
                onBlur={(e) => {
                  const next = e.currentTarget.textContent ?? "";
                  if (next !== item) edit.updateTrustItem(index, next);
                }}
              >
                {item}
              </span>
            ) : (
              item
            )}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <MarketingAddButton label="Add trust badge" onClick={() => edit?.addTrustItem()} />
      </div>
    </div>
  );
}
