"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type LandingAnalyticsDayRow = {
  date: string;
  views: number;
  sessions: number;
  orders: number;
};

export type LandingAnalyticsKpis = {
  views: number;
  sessions: number;
  orders: number;
  conversionPct: number;
};

export type LandingAnalyticsExtra = {
  days: number;
  completedCheckouts: number;
  abandonedCheckouts: number;
  rangePageViews: number;
  totalPageViewsAllTime: number;
  campaignStartIso: string;
  campaignDays: number;
  avgViewsPerDayCampaign: number;
  busiestWeekday: { name: string; views: number; sharePct: number } | null;
  productName: string;
  salesRange: { orders: number; revenueBdt: number };
  salesAllTime: { orders: number; revenueBdt: number };
  checkoutCompletePct: number;
};

function formatInt(n: number): string {
  return n.toLocaleString("en-BD");
}

function formatPct(n: number): string {
  return `${n.toFixed(1)}%`;
}

function formatBdt(n: number): string {
  return `${n.toLocaleString("en-BD", { maximumFractionDigits: 0 })} ৳`;
}

function formatAvgViews(n: number): string {
  if (n >= 100) return n.toFixed(0);
  if (n >= 10) return n.toFixed(1);
  return n.toFixed(2);
}

export function LandingAnalyticsDashboard({
  landingPageId,
  title,
  slug,
  isPublished,
  days,
  dayBuckets,
  kpis,
  extra,
}: {
  landingPageId: string;
  title: string;
  slug: string;
  isPublished: boolean;
  days: number;
  dayBuckets: LandingAnalyticsDayRow[];
  kpis: LandingAnalyticsKpis;
  extra: LandingAnalyticsExtra;
}) {
  const rangeOptions = [7, 28, 90] as const;
  const chartData = dayBuckets.map((d) => ({
    ...d,
    label: d.date.slice(5),
  }));

  const checkoutAttempts = extra.completedCheckouts + extra.abandonedCheckouts;
  const barPct = checkoutAttempts > 0 ? (extra.completedCheckouts / checkoutAttempts) * 100 : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600">
            <Link href="/admin/landing-pages" className="font-medium text-emerald-700 hover:underline">
              Landing pages
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-neutral-800">{title}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-neutral-900">Analytics</h1>
          <p className="mt-1 font-mono text-sm text-neutral-500">/landing/{slug}</p>
          {!isPublished ? (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              This page is a draft. Publish it to start collecting visitor analytics from live traffic.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Range</span>
          {rangeOptions.map((d) => (
            <Link
              key={d}
              href={`/admin/landing-pages/${landingPageId}/analytics?days=${d}`}
              scroll={false}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                days === d
                  ? "bg-emerald-700 text-white"
                  : "border border-neutral-200 bg-white text-neutral-700 hover:border-emerald-300"
              }`}
            >
              {d} days
            </Link>
          ))}
          <Link
            href={`/admin/landing-pages/${landingPageId}`}
            className="ml-0 rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-emerald-300 sm:ml-2"
          >
            Edit page
          </Link>
        </div>
      </div>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Summary</h2>
        <p className="mt-2 text-base leading-relaxed text-neutral-800">
          In the <strong>last {extra.days} days</strong>:{" "}
          <strong className="tabular-nums">{formatInt(extra.completedCheckouts)}</strong> completed checkouts
          <span className="text-neutral-400"> · </span>
          <strong className="tabular-nums">{formatInt(extra.abandonedCheckouts)}</strong> left at checkout
          <span className="text-neutral-400"> · </span>
          <strong className="tabular-nums">{formatInt(extra.rangePageViews)}</strong> page views
          <span className="text-neutral-400"> · </span>
          <strong className="tabular-nums">{formatInt(kpis.sessions)}</strong> sessions
        </p>
        <p className="mt-2 text-xs text-neutral-500">
          “Left at checkout” counts leads saved when a customer abandons the form. It is attributed to this page only
          for events after landing linkage was added; older abandoned leads may be missing from this count.
        </p>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Checkout funnel</h2>
        <p className="text-sm text-neutral-500">
          Completed orders (not cancelled) vs abandoned checkouts in the selected range.
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Completed checkout</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-neutral-900">
              {formatInt(extra.completedCheckouts)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">Orders placed from this landing</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Left at checkout</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-neutral-900">
              {formatInt(extra.abandonedCheckouts)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">Abandoned checkout leads</p>
          </div>
        </div>
        {checkoutAttempts > 0 ? (
          <div className="mt-6">
            <div className="mb-1 flex justify-between text-xs text-neutral-600">
              <span>Completed share</span>
              <span className="font-semibold tabular-nums text-neutral-900">
                {formatPct(extra.checkoutCompletePct)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-[width]"
                style={{ width: `${barPct}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              {formatInt(extra.completedCheckouts)} of {formatInt(checkoutAttempts)} checkout attempts completed
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-neutral-500">No checkout attempts in this period yet.</p>
        )}
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Traffic</h2>
        <p className="text-sm text-neutral-500">All-time views, campaign pace, and busiest weekday in the chart range.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Total page views</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900">
              {formatInt(extra.totalPageViewsAllTime)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">All time, since tracking started</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Avg views / day</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900">
              {formatAvgViews(extra.avgViewsPerDayCampaign)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Since campaign start ({new Date(extra.campaignStartIso).toLocaleDateString("en-BD", { dateStyle: "medium" })}
              ), over {formatInt(extra.campaignDays)} day{extra.campaignDays === 1 ? "" : "s"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Busiest weekday</p>
            {extra.busiestWeekday ? (
              <>
                <p className="mt-1 text-2xl font-bold text-neutral-900">{extra.busiestWeekday.name}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  <span className="tabular-nums">{formatInt(extra.busiestWeekday.views)}</span> views (
                  {formatPct(extra.busiestWeekday.sharePct)} of range total)
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-neutral-500">Not enough views in this range to compare weekdays.</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Sales via this landing</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Product: <span className="font-medium text-neutral-900">{extra.productName}</span>
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-neutral-100 bg-neutral-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Selected range</p>
            <p className="mt-2 text-xl font-bold tabular-nums text-neutral-900">{formatBdt(extra.salesRange.revenueBdt)}</p>
            <p className="mt-1 text-sm text-neutral-600">
              <span className="tabular-nums">{formatInt(extra.salesRange.orders)}</span> orders (excl. cancelled)
            </p>
          </div>
          <div className="rounded-lg border border-neutral-100 bg-neutral-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">All time</p>
            <p className="mt-2 text-xl font-bold tabular-nums text-neutral-900">{formatBdt(extra.salesAllTime.revenueBdt)}</p>
            <p className="mt-1 text-sm text-neutral-600">
              <span className="tabular-nums">{formatInt(extra.salesAllTime.orders)}</span> orders (excl. cancelled)
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(
          [
            { label: "Views (range)", value: formatInt(kpis.views), hint: "Page loads in selected range" },
            { label: "Sessions (range)", value: formatInt(kpis.sessions), hint: "Distinct visitors in range" },
            { label: "Orders (range)", value: formatInt(kpis.orders), hint: "Non-cancelled orders in range" },
            { label: "Conversion", value: formatPct(kpis.conversionPct), hint: "Orders ÷ sessions in range" },
          ] as const
        ).map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-neutral-900">{card.value}</p>
            <p className="mt-1 text-xs text-neutral-400">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Views and sessions</h2>
        <p className="text-sm text-neutral-500">Daily trend over the selected range.</p>
        <div className="mt-4 h-[320px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#737373" />
              <YAxis tick={{ fontSize: 11 }} stroke="#737373" allowDecimals={false} width={40} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e5e5e5" }}
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload as LandingAnalyticsDayRow | undefined;
                  return row?.date ?? "";
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="views" name="Views" stroke="#047857" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="sessions" name="Sessions" stroke="#0d9488" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Orders per day</h2>
        <p className="text-sm text-neutral-500">Non-cancelled orders from this landing, by day.</p>
        <div className="mt-4 h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#737373" />
              <YAxis tick={{ fontSize: 11 }} stroke="#737373" allowDecimals={false} width={40} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e5e5e5" }}
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload as LandingAnalyticsDayRow | undefined;
                  return row?.date ?? "";
                }}
              />
              <Bar dataKey="orders" name="Orders" fill="#059669" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
