import type { Metadata } from "next";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeSettings } from "@/lib/serialize";
import { MaslamaLoittaShopFunnel } from "@/components/funnel/MaslamaLoittaShopFunnel";
import { parseMaslamasLoittaShopFunnelConfig } from "@/lib/maslamas-loitta-shop-funnel-config";

export const metadata: Metadata = {
  title: "প্রিমিয়াম লইট্যা শুটকি — Maslama",
  description:
    "সমুদ্র থেকে সরাসরি সংগ্রহ, প্রাকৃতিকভাবে শুকানো লইট্যা শুটকি। ঢাকার ভিতরে/বাহিরে ডেলিভারি, COD, WhatsApp অর্ডার।",
};

export default async function MaslamasLoittaShopStepPage() {
  const settingsRow = await getOrCreateSiteSettings();
  const settings = serializeSettings(settingsRow);
  const wa = settings.whatsappNumber?.trim() || "+8801711271767";
  const phone = settings.phoneNumber?.trim() || "+8801815472222";

  const cfg = parseMaslamasLoittaShopFunnelConfig(null);
  return <MaslamaLoittaShopFunnel config={cfg} whatsappNumber={wa} phoneNumber={phone} />;
}
