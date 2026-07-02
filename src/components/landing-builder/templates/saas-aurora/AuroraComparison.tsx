"use client";

import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import type { LandingBlock, LandingThemeLocale } from "@/lib/landing-blocks";
import { useViewFadeMotion } from "./_motion";

export function AuroraComparison({
  block,
  locale,
  animateEntrance = false,
}: {
  block: Extract<LandingBlock, { type: "comparison" }>;
  locale: LandingThemeLocale;
  animateEntrance?: boolean;
}) {
  const fade = useViewFadeMotion(0, animateEntrance);
  const leading = locale === "bn" ? "var(--lp-leading-bn)" : "var(--lp-leading-en)";
  const cols = block.columns;
  const usIdx = cols.findIndex((c) => c.isUs);

  return (
    <motion.section
      className="mx-auto min-w-0 max-w-5xl px-4"
      style={{ paddingTop: "var(--lp-section-y)", paddingBottom: "var(--lp-section-y)" }}
      {...fade}
    >
      {block.heading ? (
        <h2
          className="mb-10 break-words text-center font-bold text-[var(--lp-text)]"
          style={{ fontSize: "var(--lp-text-3xl)", lineHeight: leading }}
        >
          {block.heading}
        </h2>
      ) : null}
      <div
        className="overflow-x-auto rounded-[var(--lp-radius-lg)] border border-[var(--lp-border)] bg-[var(--lp-surface)] [-webkit-overflow-scrolling:touch]"
        style={{ boxShadow: "var(--lp-shadow-md)" }}
      >
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-alt)]">
              <th
                className="px-4 py-4 font-semibold text-[var(--lp-muted)]"
                style={{ fontSize: "var(--lp-text-sm)", width: "36%" }}
              >
                {locale === "bn" ? "ফিচার" : "Feature"}
              </th>
              {cols.map((col, i) => (
                <th
                  key={i}
                  className="px-4 py-4 font-bold"
                  style={{
                    fontSize: "var(--lp-text-sm)",
                    color: col.isUs ? "var(--lp-primary-700)" : "var(--lp-text)",
                    background: col.isUs ? "color-mix(in srgb, var(--lp-primary-50) 90%, transparent)" : undefined,
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri} className="border-b border-[var(--lp-border)] last:border-0">
                <td
                  className="px-4 py-3 font-medium text-[var(--lp-text)]"
                  style={{ fontSize: "var(--lp-text-sm)", lineHeight: leading }}
                >
                  {row.feature}
                </td>
                {cols.map((_, vi) => {
                  const ok = row.values[vi] ?? false;
                  const isUsCol = usIdx === vi;
                  return (
                    <td
                      key={vi}
                      className="px-4 py-3"
                      style={{
                        background: cols[vi]?.isUs
                          ? "color-mix(in srgb, var(--lp-primary-50) 55%, transparent)"
                          : undefined,
                      }}
                    >
                      <div className="flex justify-center">
                        {ok ? (
                          <Check
                            className={
                              isUsCol
                                ? "h-5 w-5 text-[var(--lp-primary-600)]"
                                : "h-5 w-5 text-emerald-600"
                            }
                            strokeWidth={2.5}
                            aria-label={locale === "bn" ? "আছে" : "Yes"}
                          />
                        ) : (
                          <Minus className="h-5 w-5 text-[var(--lp-muted)]" strokeWidth={2} aria-hidden />
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}
