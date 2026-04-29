import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import {
  LandingAnalyticsDashboard,
  type LandingAnalyticsDayRow,
  type LandingAnalyticsKpis,
  type LandingAnalyticsExtra,
} from "@/components/admin/LandingAnalyticsDashboard";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ days?: string }>;
};

const RANGE_OPTIONS = [7, 28, 90] as const;
const ABANDONED_SOURCE = "Landing checkout (abandoned)" as const;

const ISO_DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

function parseDays(raw: string | undefined): number {
  const n = raw ? Number.parseInt(raw, 10) : NaN;
  if (RANGE_OPTIONS.includes(n as (typeof RANGE_OPTIONS)[number])) return n;
  return 28;
}

function utcDayKeys(rangeDays: number): string[] {
  const end = new Date();
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (rangeDays - 1));
  const keys: string[] = [];
  const cur = new Date(start);
  const endKey = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  while (cur.getTime() <= endKey.getTime()) {
    keys.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return keys;
}

function dayKeyFromSql(d: unknown): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  if (typeof d === "string") return d.slice(0, 10);
  return String(d).slice(0, 10);
}

/** Inclusive calendar days from start (UTC date) through end (UTC date), minimum 1. */
function utcInclusiveCampaignDays(campaignStart: Date, end: Date): number {
  const s = Date.UTC(
    campaignStart.getUTCFullYear(),
    campaignStart.getUTCMonth(),
    campaignStart.getUTCDate(),
  );
  const e = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
}

function decimalToNumber(v: unknown): number {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "bigint") return Number(v);
  if (typeof v === "object" && v !== null && "toString" in v) {
    const n = Number((v as { toString: () => string }).toString());
    return Number.isFinite(n) ? n : 0;
  }
  return Number(v) || 0;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { tenantId } = await getTenantScopeOrRedirect();
  const page = await prisma.landingPage.findFirst({
    where: { id, tenantId },
    select: { title: true },
  });
  if (!page) return { title: "Analytics | Sniporder Admin" };
  return { title: `${page.title} — Analytics | Sniporder Admin` };
}

export default async function LandingPageAnalyticsPage({ params, searchParams }: Props) {
  const { tenantId } = await getTenantScopeOrRedirect();
  const { id } = await params;
  const sp = await searchParams;
  const days = parseDays(sp.days);

  const page = await prisma.landingPage.findFirst({
    where: { id, tenantId },
    select: {
      id: true,
      title: true,
      slug: true,
      isPublished: true,
      createdAt: true,
      product: { select: { name: true } },
    },
  });
  if (!page) notFound();

  const dayKeys = utcDayKeys(days);
  const rangeStart = new Date(`${dayKeys[0]}T00:00:00.000Z`);
  const now = new Date();

  const orderWhereBase = {
    tenantId,
    landingPageId: page.id,
    status: { not: "cancelled" as const },
  };

  const [
    eventTotals,
    eventDaily,
    orderTotals,
    orderDaily,
    abandonedCount,
    viewCampaignRow,
    dowRows,
    salesRange,
    salesAllTime,
  ] = await Promise.all([
    prisma.$queryRaw<Array<{ views: bigint; sessions: bigint }>>(
      Prisma.sql`
        SELECT
          COUNT(*)::bigint AS views,
          COUNT(DISTINCT "sessionId")::bigint AS sessions
        FROM "LandingPageViewEvent"
        WHERE "landingPageId" = ${page.id}
          AND "createdAt" >= ${rangeStart}
      `,
    ),
    prisma.$queryRaw<Array<{ day: Date; views: bigint; sessions: bigint }>>(
      Prisma.sql`
        SELECT
          ("createdAt" AT TIME ZONE 'UTC')::date AS day,
          COUNT(*)::bigint AS views,
          COUNT(DISTINCT "sessionId")::bigint AS sessions
        FROM "LandingPageViewEvent"
        WHERE "landingPageId" = ${page.id}
          AND "createdAt" >= ${rangeStart}
        GROUP BY 1
        ORDER BY 1
      `,
    ),
    prisma.order.count({
      where: {
        ...orderWhereBase,
        createdAt: { gte: rangeStart },
      },
    }),
    prisma.$queryRaw<Array<{ day: Date; orders: bigint }>>(
      Prisma.sql`
        SELECT
          ("createdAt" AT TIME ZONE 'UTC')::date AS day,
          COUNT(*)::bigint AS orders
        FROM "Order"
        WHERE "landingPageId" = ${page.id}
          AND "tenantId" = ${tenantId}
          AND "status" != 'cancelled'
          AND "createdAt" >= ${rangeStart}
        GROUP BY 1
        ORDER BY 1
      `,
    ),
    prisma.lead.count({
      where: {
        tenantId,
        landingPageId: page.id,
        source: ABANDONED_SOURCE,
        createdAt: { gte: rangeStart },
      },
    }),
    prisma.$queryRaw<Array<{ allTime: bigint; sinceCampaign: bigint; firstAt: Date | null }>>(
      Prisma.sql`
        SELECT
          (SELECT COUNT(*)::bigint FROM "LandingPageViewEvent" WHERE "landingPageId" = ${page.id}) AS "allTime",
          (SELECT MIN("createdAt") FROM "LandingPageViewEvent" WHERE "landingPageId" = ${page.id}) AS "firstAt",
          (
            SELECT COUNT(*)::bigint FROM "LandingPageViewEvent" e0
            WHERE e0."landingPageId" = ${page.id}
              AND e0."createdAt" >= COALESCE(
                (SELECT MIN("createdAt") FROM "LandingPageViewEvent" e2 WHERE e2."landingPageId" = ${page.id}),
                ${page.createdAt}
              )
          ) AS "sinceCampaign"
      `,
    ),
    prisma.$queryRaw<Array<{ dow: number; views: bigint }>>(
      Prisma.sql`
        SELECT
          EXTRACT(ISODOW FROM ("createdAt" AT TIME ZONE 'UTC'))::int AS dow,
          COUNT(*)::bigint AS views
        FROM "LandingPageViewEvent"
        WHERE "landingPageId" = ${page.id}
          AND "createdAt" >= ${rangeStart}
        GROUP BY 1
      `,
    ),
    prisma.order.aggregate({
      where: { ...orderWhereBase, createdAt: { gte: rangeStart } },
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: orderWhereBase,
      _sum: { totalAmount: true },
      _count: { _all: true },
    }),
  ]);

  const vc = viewCampaignRow[0];
  const totalViewsAllTime = vc ? Number(vc.allTime) : 0;
  const viewsSinceCampaignCount = vc ? Number(vc.sinceCampaign) : 0;
  const campaignStartDate = vc?.firstAt ?? page.createdAt;
  const campaignDays = utcInclusiveCampaignDays(campaignStartDate, now);
  const avgViewsPerDayCampaign = viewsSinceCampaignCount / campaignDays;

  const viewsMap = new Map<string, { views: number; sessions: number }>();
  for (const row of eventDaily) {
    const key = dayKeyFromSql(row.day);
    viewsMap.set(key, { views: Number(row.views), sessions: Number(row.sessions) });
  }
  const ordersMap = new Map<string, number>();
  for (const row of orderDaily) {
    ordersMap.set(dayKeyFromSql(row.day), Number(row.orders));
  }

  const dayBuckets: LandingAnalyticsDayRow[] = dayKeys.map((date) => {
    const v = viewsMap.get(date);
    return {
      date,
      views: v?.views ?? 0,
      sessions: v?.sessions ?? 0,
      orders: ordersMap.get(date) ?? 0,
    };
  });

  const et = eventTotals[0];
  const totalViews = et ? Number(et.views) : 0;
  const totalSessions = et ? Number(et.sessions) : 0;
  const totalOrders = orderTotals;
  const conversionPct = totalSessions > 0 ? (totalOrders / totalSessions) * 100 : 0;

  const kpis: LandingAnalyticsKpis = {
    views: totalViews,
    sessions: totalSessions,
    orders: totalOrders,
    conversionPct,
  };

  const rangeViews = totalViews;
  let busiestWeekday: LandingAnalyticsExtra["busiestWeekday"] = null;
  if (rangeViews > 0 && dowRows.length > 0) {
    let best = dowRows[0];
    for (const row of dowRows) {
      if (Number(row.views) > Number(best.views)) best = row;
    }
    const d = Math.round(Number(best.dow));
    if (d >= 1 && d <= 7) {
      busiestWeekday = {
        name: ISO_DAY_NAMES[d - 1],
        views: Number(best.views),
        sharePct: (Number(best.views) / rangeViews) * 100,
      };
    }
  }

  const checkoutAttempts = totalOrders + abandonedCount;
  const checkoutCompletePct =
    checkoutAttempts > 0 ? (totalOrders / checkoutAttempts) * 100 : 0;

  const extra: LandingAnalyticsExtra = {
    days,
    completedCheckouts: totalOrders,
    abandonedCheckouts: abandonedCount,
    rangePageViews: rangeViews,
    totalPageViewsAllTime: totalViewsAllTime,
    campaignStartIso: campaignStartDate.toISOString(),
    campaignDays,
    avgViewsPerDayCampaign,
    busiestWeekday,
    productName: page.product.name,
    salesRange: {
      orders: salesRange._count._all,
      revenueBdt: decimalToNumber(salesRange._sum.totalAmount),
    },
    salesAllTime: {
      orders: salesAllTime._count._all,
      revenueBdt: decimalToNumber(salesAllTime._sum.totalAmount),
    },
    checkoutCompletePct,
  };

  return (
    <LandingAnalyticsDashboard
      landingPageId={page.id}
      title={page.title}
      slug={page.slug}
      isPublished={page.isPublished}
      days={days}
      dayBuckets={dayBuckets}
      kpis={kpis}
      extra={extra}
    />
  );
}
