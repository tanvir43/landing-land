import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** Super-admin: list published landing pages for a tenant (for Sniporder homepage featured storefront). */
export async function GET(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const tenantSlug = new URL(request.url).searchParams.get("tenantSlug")?.trim().toLowerCase();
  if (!tenantSlug) {
    return NextResponse.json({ error: "tenantSlug query is required" }, { status: 400 });
  }

  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
    select: { id: true },
  });
  if (!tenant) {
    return NextResponse.json({ landingPages: [] as const });
  }

  const landingPages = await prisma.landingPage.findMany({
    where: { tenantId: tenant.id, isPublished: true },
    orderBy: { updatedAt: "desc" },
    select: { slug: true, title: true, templateId: true },
  });

  return NextResponse.json({ landingPages });
}
