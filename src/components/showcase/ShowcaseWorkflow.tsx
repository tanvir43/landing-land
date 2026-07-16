"use client";

import type { ReactNode } from "react";
import {
  LayoutTemplate,
  BarChart3,
  ShoppingCart,
  MessageCircle,
  ChevronRight,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

import { EditableText } from "@/components/landing-builder/edit/EditableText";
import type { MarketingHomepageCopy } from "@/lib/marketing-homepage-copy";

const M = "__marketing__";

type WorkflowStep = {
  step: number;
  icon: LucideIcon;
  titleKey: keyof MarketingHomepageCopy;
  descKey: keyof MarketingHomepageCopy;
  title: string;
  description: string;
  preview: ReactNode;
};

function LandingPagePreview() {
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200/80 bg-white shadow-sm">
      <div className="h-2.5 bg-gradient-to-r from-emerald-500/90 to-emerald-400/70" />
      <div className="space-y-2.5 p-3">
        <div className="h-2.5 w-3/5 rounded-full bg-neutral-300" />
        <div className="h-2 w-4/5 rounded-full bg-neutral-200" />
        <div className="mt-1 h-[4.25rem] rounded-md bg-gradient-to-br from-emerald-50 to-white ring-1 ring-emerald-100/90" />
        <div className="flex gap-2">
          <div className="flex h-7 flex-1 items-center justify-center rounded bg-[#059669] text-[9px] font-semibold text-white">
            অর্ডার করুন
          </div>
          <div className="flex h-7 w-12 items-center justify-center rounded border border-neutral-200 bg-white text-[8px] font-medium text-neutral-500">
            বিস্তারিত
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaPixelPreview() {
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200/80 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-sm bg-[#059669]" aria-hidden />
        <span className="text-[10px] font-semibold text-neutral-800">Enable Meta Pixel</span>
      </div>
      <div className="mt-2.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1.5">
        <span className="font-mono text-[9px] tracking-wide text-neutral-600">123456789012345</span>
      </div>
      <div className="mt-2.5 flex items-center justify-between rounded-md bg-emerald-50 px-2.5 py-1.5 ring-1 ring-emerald-100">
        <span className="text-[9px] font-semibold text-emerald-900">Conversion API</span>
        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[8px] font-bold text-white">
          ON
        </span>
      </div>
    </div>
  );
}

function OrdersPreview() {
  const rows = [
    { id: "#1042", name: "Rahim", total: "1,250" },
    { id: "#1041", name: "Sadia", total: "890" },
    { id: "#1040", name: "Karim", total: "2,100" },
  ];
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200/80 bg-white shadow-sm">
      <div className="grid grid-cols-3 gap-1 border-b border-neutral-100 bg-neutral-50 px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-wide text-neutral-500">
        <span>Order</span>
        <span>Customer</span>
        <span className="text-right">Total</span>
      </div>
      {rows.map((row) => (
        <div
          key={row.id}
          className="grid grid-cols-3 gap-1 border-b border-neutral-50 px-2.5 py-1.5 last:border-0"
        >
          <span className="font-mono text-[9px] font-semibold text-emerald-700">{row.id}</span>
          <span className="truncate text-[9px] text-neutral-700">{row.name}</span>
          <span className="text-right text-[9px] font-bold text-neutral-800">{row.total} ৳</span>
        </div>
      ))}
    </div>
  );
}

function CrmPreview() {
  return (
    <div className="space-y-2">
      {[
        { name: "Fatima K.", status: "Follow up", wa: true },
        { name: "Nasir H.", status: "New", wa: false },
      ].map((lead) => (
        <div
          key={lead.name}
          className="flex items-center gap-2 rounded-lg border border-neutral-200/80 bg-white px-2.5 py-2 shadow-sm"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700">
            {lead.name[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold text-neutral-800">{lead.name}</p>
            <p className="text-[8px] text-neutral-500">{lead.status}</p>
          </div>
          {lead.wa && (
            <span className="shrink-0 rounded bg-[#25D366]/15 px-1.5 py-0.5 text-[8px] font-bold text-[#128C7E]">
              WA
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function StepConnector() {
  return (
    <>
      <div className="flex shrink-0 items-center justify-center py-3 lg:hidden" aria-hidden>
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50/60">
          <ChevronDown className="h-4 w-4 text-emerald-600/70" strokeWidth={2} />
        </div>
      </div>
      <div className="hidden shrink-0 items-center justify-center px-1.5 lg:flex" aria-hidden>
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50/60">
          <ChevronRight className="h-4 w-4 text-emerald-600/70" strokeWidth={2} />
        </div>
      </div>
    </>
  );
}

function WorkflowCard({ step, icon: Icon, titleKey, descKey, title, description, preview }: WorkflowStep) {
  return (
    <article className="group flex min-w-0 flex-1 flex-col rounded-[20px] border border-neutral-200/80 bg-white p-6 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-emerald-200/80 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <span
          className="text-5xl font-bold leading-none tracking-tight text-emerald-100 transition-colors duration-200 group-hover:text-emerald-200/90 sm:text-6xl"
          aria-hidden
        >
          {String(step).padStart(2, "0")}
        </span>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
          <Icon className="h-5 w-5 text-[#059669]" strokeWidth={2} />
        </div>
      </div>

      <EditableText
        blockId={M}
        path={titleKey}
        settingsKey={titleKey}
        value={title}
        as="h3"
        className="mt-5 text-base font-semibold tracking-tight text-neutral-900 sm:text-lg"
        removable
      />
      <EditableText
        blockId={M}
        path={descKey}
        settingsKey={descKey}
        value={description}
        as="p"
        className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-600"
        multiline
        removable
      />

      <div className="mt-auto pt-6">
        <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/80 p-3 sm:p-3.5">
          {preview}
        </div>
      </div>
    </article>
  );
}

export function ShowcaseWorkflow({ copy }: { copy: MarketingHomepageCopy }) {
  const steps: WorkflowStep[] = [
    {
      step: 1,
      icon: LayoutTemplate,
      titleKey: "workflow1Title",
      descKey: "workflow1Desc",
      title: copy.workflow1Title,
      description: copy.workflow1Desc,
      preview: <LandingPagePreview />,
    },
    {
      step: 2,
      icon: BarChart3,
      titleKey: "workflow2Title",
      descKey: "workflow2Desc",
      title: copy.workflow2Title,
      description: copy.workflow2Desc,
      preview: <MetaPixelPreview />,
    },
    {
      step: 3,
      icon: ShoppingCart,
      titleKey: "workflow3Title",
      descKey: "workflow3Desc",
      title: copy.workflow3Title,
      description: copy.workflow3Desc,
      preview: <OrdersPreview />,
    },
    {
      step: 4,
      icon: MessageCircle,
      titleKey: "workflow4Title",
      descKey: "workflow4Desc",
      title: copy.workflow4Title,
      description: copy.workflow4Desc,
      preview: <CrmPreview />,
    },
  ];

  return (
    <div className="mt-16 flex flex-col lg:mt-20 lg:flex-row lg:items-stretch">
      {steps.map((step, index) => (
        <div key={step.step} className="flex flex-col lg:contents">
          <WorkflowCard {...step} />
          {index < steps.length - 1 && <StepConnector />}
        </div>
      ))}
    </div>
  );
}
