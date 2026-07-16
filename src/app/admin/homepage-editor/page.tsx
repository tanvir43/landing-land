import { redirect } from "next/navigation";

import { MarketingHomepageEditor } from "@/components/admin/MarketingHomepageEditor";
import { getOptionalTenantScope } from "@/lib/admin-scope";
import {
  getMarketingHomepageDocument,
  getShowcaseFeaturedPublicConfig,
} from "@/lib/showcase-featured";
import { getShowcaseGalleryCards } from "@/lib/showcase-gallery";
import { getPublicTemplateCatalogItems } from "@/lib/public-template-catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit public homepage | Sniporder Admin",
};

/**
 * Full-page mirror of `/` for super-admins — click any marketing text to edit,
 * hide/restore sections & fields, manage nav links — then save to update live `/`.
 */
export default async function AdminHomepageEditorPage() {
  const { role } = await getOptionalTenantScope();
  if (role !== "super_admin") redirect("/admin/settings");

  const [doc, featured, galleryCards, catalogItems] = await Promise.all([
    getMarketingHomepageDocument(),
    getShowcaseFeaturedPublicConfig(),
    getShowcaseGalleryCards(),
    getPublicTemplateCatalogItems(),
  ]);

  const { exampleHref, ...initialDocument } = doc;
  void exampleHref;

  return (
    <MarketingHomepageEditor
      initialDocument={initialDocument}
      featured={featured}
      galleryCards={galleryCards}
      catalogItems={catalogItems}
    />
  );
}
