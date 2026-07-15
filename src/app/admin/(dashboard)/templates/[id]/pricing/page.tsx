import Link from "next/link";
import { ArrowLeft, ExternalLink, Settings2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { TemplateCatalogSettingsForm } from "@/components/admin/TemplateCatalogSettingsForm";
import { getOptionalTenantScope } from "@/lib/admin-scope";
import { getTemplateById, getTemplateProductPlan } from "@/lib/landing-templates";
import { landingTemplateProductPlanLabel } from "@/lib/landing-templates/product-plan";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { isTemplateInShowcaseGallery } from "@/lib/showcase-gallery";
import { splitTemplatePricingStorage } from "@/lib/template-pricing";
import {
  parseTemplateProductPlanOverrides,
  resolveCatalogTemplatePlan,
} from "@/lib/template-product-plan-overrides";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const template = getTemplateById(id);
  return {
    title: template ? `${template.name} · Catalog plan & price` : "Template catalog settings",
  };
}

export default async function AdminTemplateCatalogSettingsPage({ params }: Props) {
  const { role } = await getOptionalTenantScope();
  if (role !== "super_admin") redirect("/templates");

  const { id } = await params;
  const template = getTemplateById(id);
  if (!template) notFound();

  const settings = await getOrCreateSiteSettings();
  const { overrides: pricingOverrides, planDefaults } = splitTemplatePricingStorage(
    (settings as { templatePricing?: unknown }).templatePricing,
  );
  const planOverrides = parseTemplateProductPlanOverrides(
    (settings as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides,
  );
  const defaultPlan = getTemplateProductPlan(template);
  const currentPlan = resolveCatalogTemplatePlan(template, planOverrides);
  const hasPlanOverride = Object.prototype.hasOwnProperty.call(planOverrides, template.id);
  const showInCarousel = await isTemplateInShowcaseGallery(template.id);
  const previewHref = `/templates/${encodeURIComponent(template.id)}/preview`;
  const editHref = `/admin/open/template/${encodeURIComponent(template.id)}`;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href="/templates"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Public template catalog
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
              Catalog plan &amp; price
            </p>
            <h1 className="mt-1 text-2xl font-bold text-neutral-900">{template.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">
              Set the plan badge and price visitors see on{" "}
              <code className="rounded bg-neutral-100 px-1">/templates</code> for this theme.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
              <span className="rounded-full bg-neutral-100 px-2.5 py-1 font-mono">{template.id}</span>
              <span className="rounded-full bg-violet-50 px-2.5 py-1 font-semibold text-violet-800">
                Registry default: {landingTemplateProductPlanLabel(defaultPlan, "en")}
              </span>
              {currentPlan != null ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                  Catalog shows: {landingTemplateProductPlanLabel(currentPlan, "en")}
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-900">
                  Badge hidden
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href={editHref}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-950 shadow-sm transition hover:border-amber-300 hover:bg-amber-100"
            >
              <Settings2 className="h-4 w-4" />
              সেটিংস
            </Link>
            <a
              href={previewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-800 shadow-sm transition hover:border-emerald-300 hover:text-emerald-900"
            >
              <ExternalLink className="h-4 w-4" />
              Live preview
            </a>
          </div>
        </div>
      </div>

      <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <TemplateCatalogSettingsForm
          templateId={template.id}
          templateName={template.name}
          defaultPlan={defaultPlan}
          currentPlan={currentPlan}
          hasPlanOverride={hasPlanOverride}
          planPricing={planDefaults}
          priceOverride={pricingOverrides[template.id]}
          initialShowInCarousel={showInCarousel}
        />
      </section>
    </div>
  );
}
