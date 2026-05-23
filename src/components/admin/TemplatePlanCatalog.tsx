"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  LANDING_TEMPLATE_PRODUCT_PLAN_ORDER,
  landingTemplateProductPlanLabel,
} from "@/lib/landing-templates/product-plan";
import type {
  LandingTemplateProductPlan,
  LandingTemplateSummary,
} from "@/lib/landing-templates/types";

/** This page only lists templates we have shipped for the plan catalog (expand later). */
const PLAN_CATALOG_TEMPLATE_IDS = new Set<string>([
  "minimal-fast-commerce",
  "flash-deal-funnel",
  "story-led-trust-commerce",
  "structured-trust-commerce",
  "story-commerce-experience",
  "conversion-story-funnel",
  /** Premium BD flagship — video / flash / organic / brand story. */
  "bd-video-sales-funnel-elite",
  "bd-flash-sale-conversion-pro",
  "bd-organic-commerce-elite",
  "bd-trusted-brand-story-commerce",
]);

/**
 * Plan catalog: filtered list, grouped by product plan. Empty plan rows are omitted.
 */
export function TemplatePlanCatalog() {
  const [templates, setTemplates] = useState<LandingTemplateSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/landing-templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load templates");
        if (!cancelled) setTemplates(data as LandingTemplateSummary[]);
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load templates";
        setLoadError(msg);
        toast.error(msg);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleTemplates = useMemo(() => {
    if (!templates) return null;
    return templates.filter((t) => PLAN_CATALOG_TEMPLATE_IDS.has(t.id));
  }, [templates]);

  const byPlan = useMemo(() => {
    const map: Record<LandingTemplateProductPlan, LandingTemplateSummary[]> = {
      regular: [],
      standard: [],
      premium: [],
    };
    if (!visibleTemplates) return map;
    for (const t of visibleTemplates) {
      map[t.productPlan].push(t);
    }
    return map;
  }, [visibleTemplates]);

  const plansToShow = useMemo(() => {
    if (!visibleTemplates) return [];
    return LANDING_TEMPLATE_PRODUCT_PLAN_ORDER.filter((plan) => byPlan[plan].length > 0);
  }, [byPlan, visibleTemplates]);

  if (templates === null && !loadError) {
    return (
      <div className="max-w-md">
        <SkeletonCard />
      </div>
    );
  }

  if (loadError && !templates) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {loadError}
      </div>
    );
  }

  if (templates !== null && visibleTemplates?.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-600">
        No plan-catalog templates are available for this tenant (or they are hidden).
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {plansToShow.map((plan) => (
        <section key={plan} aria-labelledby={`plan-${plan}`}>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-neutral-200 pb-3">
            <div>
              <h2 id={`plan-${plan}`} className="text-lg font-bold text-neutral-900">
                <span className="mr-2">{landingTemplateProductPlanLabel(plan, "bn")}</span>
                <span className="text-neutral-400">·</span>
                <span className="ml-2 font-semibold text-neutral-600">
                  {landingTemplateProductPlanLabel(plan, "en")}
                </span>
              </h2>
            </div>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
              {visibleTemplates ? byPlan[plan].length : "…"} themes
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates === null
              ? Array.from({ length: 1 }).map((_, i) => <SkeletonCard key={`${plan}-sk-${i}`} />)
              : byPlan[plan].map((t) => <PlanTemplateCard key={t.id} template={t} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="aspect-[4/3] w-full bg-neutral-100" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-2/3 rounded bg-neutral-200" />
        <div className="h-3 w-full rounded bg-neutral-100" />
      </div>
    </div>
  );
}

function PlanTemplateCard({ template }: { template: LandingTemplateSummary }) {
  const locked = template.locked;
  const href = `/admin/landing-pages/new?template=${encodeURIComponent(template.id)}`;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:border-emerald-300">
      <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-neutral-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={template.previewImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {locked ? (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-900/55 text-center text-xs font-semibold text-white">
            Locked
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-snug text-neutral-900">{template.name}</h3>
          <PlanRowBadge plan={template.productPlan} />
        </div>
        <p className="line-clamp-2 text-xs text-neutral-600">{template.description}</p>
        <p className="font-mono text-[10px] text-neutral-400">{template.id}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {locked ? (
            <Link
              href="/admin/billing/themes"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Unlock
            </Link>
          ) : (
            <Link
              href={href}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-800"
            >
              নতুন পেজে ব্যবহার করুন / Use on new page
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function PlanRowBadge({ plan }: { plan: LandingTemplateProductPlan }) {
  const styles: Record<LandingTemplateProductPlan, string> = {
    regular: "bg-sky-50 text-sky-800 border-sky-200",
    standard: "bg-violet-50 text-violet-800 border-violet-200",
    premium: "bg-amber-50 text-amber-900 border-amber-200",
  };
  return (
    <span
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${styles[plan]}`}
    >
      {plan}
    </span>
  );
}
