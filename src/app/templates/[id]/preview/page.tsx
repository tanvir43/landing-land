import { notFound } from "next/navigation";

import { LandingPageView } from "@/components/landing-builder/LandingPageView";
import {
  cloneTemplateBlocks,
  getTemplateById,
  type LandingLocale,
} from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { serializeSettings } from "@/lib/serialize";
import { buildPreviewProduct } from "@/lib/template-preview";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Non-interactive live preview of a built-in landing template, used as the
 * iframe source on the public `/templates` catalog. Renders the template's
 * preset blocks/theme with a synthetic product; all tracking is suppressed
 * via `preview`.
 */
export default async function TemplatePreviewPage({ params, searchParams }: Props) {
  const { id } = await params;
  const template = getTemplateById(id);
  if (!template) notFound();

  const sp = await searchParams;
  const localeParam = sp.locale;
  const locale: LandingLocale =
    localeParam === "en" || localeParam === "bn" ? localeParam : template.defaultLocale;

  const settingsRow = await getOrCreateSiteSettings();
  const settings = serializeSettings(settingsRow);
  const blocks = cloneTemplateBlocks(template, locale);
  const product = buildPreviewProduct(template);

  return (
    <LandingPageView
      blocks={blocks}
      product={product}
      settings={settings}
      landingPageId={`preview-${template.id}`}
      theme={template.theme}
      announcementBar={null}
      templateId={template.id}
      locale={locale}
      preview
    />
  );
}
