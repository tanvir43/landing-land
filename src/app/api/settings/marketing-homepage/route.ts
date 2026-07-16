import { NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getOrCreateSiteSettings } from "@/lib/settings";
import {
  normalizeMarketingHomepageCopyInput,
  resolveMarketingHomepageCopy,
} from "@/lib/marketing-homepage-copy";
import {
  parseMarketingHomepageLayout,
  serializeMarketingHomepageDocument,
} from "@/lib/marketing-homepage-layout";

export const dynamic = "force-dynamic";

/**
 * Super-admin: save public marketing homepage (`/`) copy + layout
 * (nav links, hidden fields/sections, package features, trust items).
 */
export async function PUT(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: {
    marketingHomepageCopy?: unknown;
    layout?: unknown;
    displayName?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const displayName =
    typeof body.displayName === "string" && body.displayName.trim()
      ? body.displayName.trim()
      : "Sniporder";

  const normalized = normalizeMarketingHomepageCopyInput(body.marketingHomepageCopy);
  if ("error" in normalized) {
    return NextResponse.json({ error: normalized.error }, { status: 400 });
  }

  const copy = resolveMarketingHomepageCopy(normalized.value, displayName);
  const layout = parseMarketingHomepageLayout(
    body.layout != null ? { __layout: body.layout } : normalized.value,
    copy,
  );

  const toStore = serializeMarketingHomepageDocument({ copy, layout }, displayName);

  // Preserve unrelated keys (e.g. heroExampleLinkText).
  const current = await getOrCreateSiteSettings();
  const existing =
    current.showcaseMarketing &&
    typeof current.showcaseMarketing === "object" &&
    !Array.isArray(current.showcaseMarketing)
      ? { ...(current.showcaseMarketing as Record<string, unknown>) }
      : {};

  delete existing.__layout;
  for (const key of Object.keys(copy)) {
    delete existing[key];
  }

  const next = { ...existing, ...toStore };

  const updated = await prisma.siteSettings.update({
    where: { id: "site" },
    data: { showcaseMarketing: next as Prisma.InputJsonValue },
    select: { showcaseMarketing: true },
  });

  return NextResponse.json({
    ok: true,
    copy: resolveMarketingHomepageCopy(updated.showcaseMarketing, displayName),
    layout: parseMarketingHomepageLayout(updated.showcaseMarketing, copy),
  });
}
