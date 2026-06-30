import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3 } from "lucide-react";

import { ALL_TEMPLATES, getTemplateProductPlan } from "@/lib/landing-templates";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { parseTemplatePricing } from "@/lib/template-pricing";
import { TemplateCatalog, type CatalogItem } from "@/components/templates/TemplateCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "টেমপ্লেট ও মূল্য | Sniporder",
  description:
    "Sniporder-এর সব ল্যান্ডিং পেজ টেমপ্লেট লাইভ প্রিভিউ ও মূল্যসহ দেখুন। আপনার পণ্যের জন্য সঠিক থিমটি বেছে নিন।",
};

export default async function TemplatesPage() {
  const settings = await getOrCreateSiteSettings();
  const pricing = parseTemplatePricing(
    (settings as { templatePricing?: unknown }).templatePricing,
  );

  // Only templates with a super-admin set price are shown on the public catalog.
  const items: CatalogItem[] = ALL_TEMPLATES.flatMap((t) => {
    const price = pricing[t.id];
    if (!price) return [];
    return [
      {
        id: t.id,
        name: t.name,
        description: t.description,
        plan: getTemplateProductPlan(t),
        previewHref: `/templates/${encodeURIComponent(t.id)}/preview`,
        price: price.price,
        compareAtPrice: price.compareAtPrice ?? null,
      },
    ];
  });

  return (
    <div className="min-h-screen bg-white font-bengali text-neutral-900">
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#059669] text-white shadow-sm">
              <BarChart3 className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="text-xl font-bold tracking-tight text-neutral-900">Sniporder</span>
          </Link>
          <Link
            href="/admin/login"
            className="text-[15px] font-medium text-neutral-900 transition hover:text-[#059669]"
          >
            সাইন ইন
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#059669]">
            সব টেমপ্লেট
          </p>
          <h1 className="mt-3 text-3xl font-bold text-neutral-900 sm:text-4xl">
            লাইভ প্রিভিউ ও মূল্যসহ আমাদের সব থিম
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-600">
            প্রতিটি টেমপ্লেটের লাইভ প্রিভিউ ও মূল্য দেখুন। যেকোনো থিমে ক্লিক করে পুরো পেজটি নতুন ট্যাবে
            খুলে দেখুন।
          </p>
        </div>

        <div className="mt-12">
          {items.length === 0 ? (
            <p className="mx-auto max-w-md rounded-xl border border-dashed border-neutral-300 px-4 py-12 text-center text-sm text-neutral-500">
              এখনো কোনো টেমপ্লেটের মূল্য নির্ধারণ করা হয়নি। শীঘ্রই আসছে।
            </p>
          ) : (
            <TemplateCatalog items={items} />
          )}
        </div>
      </section>
    </div>
  );
}
