import type { Metadata } from "next";
import { ShowcaseLanding } from "@/components/showcase/ShowcaseLanding";
import { getShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import { getShowcaseGalleryCards } from "@/lib/showcase-gallery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sniporder — মিনিটের মধ্যে প্রফেশনাল ল্যান্ডিং পেজ",
  description:
    "কোডিং ছাড়াই দ্রুত, মোবাইল-ফ্রেন্ডলি ও কনভার্শন-ফোকাসড ল্যান্ডিং পেজ। Meta Pixel, CAPI, Custom Domain ও Ready Templates।",
};

export default async function HomePage() {
  const [featured, galleryCards] = await Promise.all([
    getShowcaseFeaturedPublicConfig(),
    getShowcaseGalleryCards(),
  ]);
  return <ShowcaseLanding featured={featured} galleryCards={galleryCards} />;
}
