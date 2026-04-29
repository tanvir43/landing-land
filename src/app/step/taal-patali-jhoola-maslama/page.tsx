import type { Metadata } from "next";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeSettings } from "@/lib/serialize";
import { TaalPataliMaslamaFunnel } from "@/components/funnel/TaalPataliMaslamaFunnel";
import { parseTaalPataliFunnelConfig } from "@/lib/taal-patali-funnel-config";

export const metadata: Metadata = {
  title: "তাল পাটালি ও ঝোলা গুড় — Maslama",
  description:
    "কোনো কৃত্তিমতা ও কেমিক্যাল ছাড়া নিয়ামতপুরের প্রিমিয়াম তাল পাটালি ও ঝোলা গুড়। ক্যাশ অন ডেলিভারি।",
};

export default async function TaalPataliJhoolaMaslamaStepPage() {
  const settingsRow = await getOrCreateSiteSettings();
  const settings = serializeSettings(settingsRow);
  const wa = settings.whatsappNumber?.trim() || "+8801711271767";

  const cfg = parseTaalPataliFunnelConfig(null);
  return <TaalPataliMaslamaFunnel config={cfg} whatsappNumber={wa} />;
}
