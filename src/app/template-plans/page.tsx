import type { Metadata } from "next";
import { LandingTemplatePlansShowcase } from "@/components/marketing/LandingTemplatePlansShowcase";

export const metadata: Metadata = {
  title: "ল্যান্ডিং টেমপ্লেট প্ল্যান",
  description:
    "রেগুলার, স্ট্যান্ডার্ড ও প্রিমিয়াম—১০টি ল্যান্ডিং টেমপ্লেট কীভাবে তিনটি প্ল্যানে ভাগ করা হয়েছে তার তুলনামূলক পেজ।",
};

export default function TemplatePlansPage() {
  return <LandingTemplatePlansShowcase />;
}
