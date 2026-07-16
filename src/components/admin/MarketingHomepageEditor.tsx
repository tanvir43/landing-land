"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, ExternalLink, Save } from "lucide-react";

import { MarketingEditProvider } from "@/components/showcase/edit/MarketingEditContext";
import { MarketingRestorePanel } from "@/components/showcase/edit/MarketingSectionChrome";
import { ShowcaseLanding } from "@/components/showcase/ShowcaseLanding";
import type { CatalogItem } from "@/components/templates/TemplateCatalog";
import type { MarketingHomepageDocument } from "@/lib/marketing-homepage-layout";
import type { ShowcaseFeaturedPublicConfig } from "@/lib/showcase-featured";
import type { ShowcaseGalleryCard } from "@/lib/showcase-gallery";

export function MarketingHomepageEditor({
  initialDocument,
  featured,
  galleryCards,
  catalogItems,
}: {
  initialDocument: MarketingHomepageDocument;
  featured: ShowcaseFeaturedPublicConfig;
  galleryCards: ShowcaseGalleryCard[];
  catalogItems: CatalogItem[];
}) {
  const router = useRouter();
  const [doc, setDoc] = useState(initialDocument);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const onChange = useCallback((next: MarketingHomepageDocument) => {
    setDoc(next);
    setDirty(true);
  }, []);

  const liveFeatured: ShowcaseFeaturedPublicConfig = {
    ...featured,
    sectionEyebrow: doc.copy.sectionEyebrow,
    headline: doc.copy.headline,
    body: doc.copy.body,
    visitStorefrontCta: doc.copy.visitStorefrontCta,
    cardEyebrow: doc.copy.cardEyebrow,
    cardTitle: doc.copy.cardTitle,
    cardSubtitle: doc.copy.cardSubtitle,
  };

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings/marketing-homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marketingHomepageCopy: doc.copy,
          layout: doc.layout,
          displayName: doc.displayName,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "সেভ হয়নি");
        return;
      }
      setDirty(false);
      toast.success("হোমপেজ সেভ হয়েছে — / এ দেখা যাবে");
      router.refresh();
    } catch {
      toast.error("সেভ হয়নি");
    } finally {
      setSaving(false);
    }
  }

  return (
    <MarketingEditProvider doc={doc} onChange={onChange}>
      <div className="min-h-screen bg-white">
        <div className="sticky top-0 z-[80] border-b border-neutral-200 bg-white/95 shadow-sm backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-emerald-800"
              >
                <ArrowLeft className="h-4 w-4" />
                Settings
              </Link>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                Public homepage — inline edit
                {dirty ? (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                    Unsaved
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-neutral-500">
                টেক্সট এডিট · এলিমেন্ট/লিঙ্ক অ্যাড-রিমুভ · ব্লক হাইড — সেভ করলে{" "}
                <code className="rounded bg-neutral-100 px-1">/</code> এ reflect হবে।
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-800 hover:border-emerald-300"
              >
                <ExternalLink className="h-4 w-4" />
                Live site
              </a>
              <button
                type="button"
                onClick={save}
                disabled={saving || !dirty}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "সেভ হচ্ছে…" : "সেভ করুন"}
              </button>
            </div>
          </div>
          <MarketingRestorePanel />
        </div>

        <ShowcaseLanding
          featured={liveFeatured}
          galleryCards={galleryCards}
          catalogItems={catalogItems}
          copy={doc.copy}
          layout={doc.layout}
        />
      </div>
    </MarketingEditProvider>
  );
}
