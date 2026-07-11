"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { LandingBlockStyles } from "@/lib/landing-blocks";

type BlockFieldContextValue = {
  styles?: LandingBlockStyles;
  hiddenTextFields?: string[];
};

/**
 * Carries a single block's per-field style overrides (font scale, …) and
 * editor-hidden text field paths down to `EditableText` primitives.
 */
const BlockFieldStylesContext = createContext<BlockFieldContextValue | undefined>(
  undefined,
);

export function BlockFieldStylesProvider({
  styles,
  hiddenTextFields,
  children,
}: {
  styles: LandingBlockStyles | undefined;
  hiddenTextFields?: string[];
  children: ReactNode;
}) {
  return (
    <BlockFieldStylesContext.Provider value={{ styles, hiddenTextFields }}>
      {children}
    </BlockFieldStylesContext.Provider>
  );
}

/** Font-size multiplier for a field path (1 when unset). */
export function useFieldFontScale(path: string): number | undefined {
  const ctx = useContext(BlockFieldStylesContext);
  return ctx?.styles?.[path]?.fontScale;
}

export function useHiddenTextFields(): string[] | undefined {
  return useContext(BlockFieldStylesContext)?.hiddenTextFields;
}
