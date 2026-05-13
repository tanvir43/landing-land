"use client";

import type { BespokeRendererProps } from "../registry";
import { TaalPataliMaslamaFunnel } from "@/components/funnel/TaalPataliMaslamaFunnel";
import { parseTaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";
import type { TaalPataliFunnelSectionId } from "@/lib/taal-patali-funnel-sections";

/**
 * Renders the BD step funnel; `blocks` are ignored on the public surface
 * (kept for admin editor + translate).
 */
export function TaalPataliStepBespokeRenderer({
  settings,
  funnelConfig,
  funnelEditorSection,
}: BespokeRendererProps) {
  const cfg = (funnelConfig as ReturnType<typeof parseTaalPataliFunnelConfig> | null) ?? parseTaalPataliFunnelConfig(null);
  const focus =
    typeof funnelEditorSection === "string"
      ? (funnelEditorSection as TaalPataliFunnelSectionId)
      : null;
  return (
    <div className="min-w-0 w-full" data-maslama-vc="hero">
      <TaalPataliMaslamaFunnel
        config={cfg}
        whatsappNumber={settings.whatsappNumber}
        editorSectionFocus={focus}
      />
    </div>
  );
}
