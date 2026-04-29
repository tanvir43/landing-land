import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

type LeadStatusKey = "NEW" | "CONTACTED" | "INTERESTED" | "WON" | "LOST";

export async function GET() {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  try {
    const [total, grouped] = await Promise.all([
      prisma.lead.count({ where: { tenantId } }),
      prisma.lead.groupBy({
        by: ["status"],
        where: { tenantId },
        _count: { _all: true },
      }),
    ]);

    const byStatus: Record<LeadStatusKey, number> = {
      NEW: 0,
      CONTACTED: 0,
      INTERESTED: 0,
      WON: 0,
      LOST: 0,
    };

    for (const row of grouped) {
      if (row.status in byStatus) {
        byStatus[row.status] = row._count._all;
      }
    }

    const won = byStatus.WON;
    const conversionRate = total === 0 ? 0 : won / total;

    return NextResponse.json({
      total,
      byStatus,
      conversionRate,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch lead stats" }, { status: 500 });
  }
}
