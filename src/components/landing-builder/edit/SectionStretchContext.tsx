"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Editor-set section height from `BlockHighlightWrap` — lets inner section
 * shells (e.g. `TbsSectionShell`) paint their background across the full
 * stretched box instead of leaving a blank gap below content.
 */
const SectionStretchHeightContext = createContext<number | undefined>(undefined);

export function SectionStretchHeightProvider({
  height,
  children,
}: {
  height: number | undefined;
  children: ReactNode;
}) {
  return (
    <SectionStretchHeightContext.Provider value={height}>
      {children}
    </SectionStretchHeightContext.Provider>
  );
}

export function useSectionStretchHeight(): number | undefined {
  return useContext(SectionStretchHeightContext);
}
