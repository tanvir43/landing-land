"use client";

import type { BespokeRendererProps } from "../registry";
import { MaslamaLoittaShopFunnel } from "@/components/funnel/MaslamaLoittaShopFunnel";
import { parseMaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";
import type { MaslamasLoittaShopFunnelSectionId } from "@/lib/maslamas-loitta-shop-sections";

export function MaslamasLoittaShopStepBespokeRenderer({
  settings,
  funnelConfig,
  funnelEditorSection,
}: BespokeRendererProps) {
  const cfg = parseMaslamasLoittaShopFunnelConfig(funnelConfig ?? null);
  const section =
    typeof funnelEditorSection === "string"
      ? (funnelEditorSection as MaslamasLoittaShopFunnelSectionId)
      : null;
  return (
    <MaslamaLoittaShopFunnel
      config={cfg}
      whatsappNumber={settings.whatsappNumber}
      phoneNumber={settings.phoneNumber}
      editorSectionFocus={section}
    />
  );
}
