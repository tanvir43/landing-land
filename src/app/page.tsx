import type { Metadata } from "next";
import { ShowcaseLanding } from "@/components/showcase/ShowcaseLanding";
import {
  getMarketingHomepageDocument,
  getShowcaseFeaturedPublicConfig,
} from "@/lib/showcase-featured";
import { getShowcaseGalleryCards } from "@/lib/showcase-gallery";
import { getPublicTemplateCatalogItems } from "@/lib/public-template-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sniporder — হাই-কনভার্টিং ল্যান্ডিং পেজ সহজেই",
  description:
    "টেমপ্লেট বেছে নিন, কাস্টমাইজ করুন, আর Facebook থেকে আসা ভিজিটরকে অর্ডারে নিয়ে যান—কোডিং ছাড়াই।",
};

export default async function HomePage() {
  const [doc, featured, galleryCards, catalogItems] = await Promise.all([
    getMarketingHomepageDocument(),
    getShowcaseFeaturedPublicConfig(),
    getShowcaseGalleryCards(),
    getPublicTemplateCatalogItems(),
  ]);
  return (
    <ShowcaseLanding
      featured={featured}
      galleryCards={galleryCards}
      catalogItems={catalogItems}
      copy={doc.copy}
      layout={doc.layout}
    />
  );
}
