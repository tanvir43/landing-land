import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import {
  normalizeTemplateProductPlanPatch,
  parseTemplateProductPlanOverrides,
  serializeTemplateProductPlanOverrides,
} from "@/lib/template-product-plan-overrides";

export const dynamic = "force-dynamic";

const TEMPLATE_IDS = new Set(ALL_TEMPLATES.map((t) => t.id));

export async function PATCH(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const src = body as Record<string, unknown>;
  const templateId = typeof src.templateId === "string" ? src.templateId : "";
  const patch = normalizeTemplateProductPlanPatch(templateId, src.plan, TEMPLATE_IDS);
  if ("error" in patch) {
    return NextResponse.json({ error: patch.error }, { status: 400 });
  }

  const site = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { templateProductPlanOverrides: true },
  });
  const current = parseTemplateProductPlanOverrides(site?.templateProductPlanOverrides);
  const next = { ...current };

  if (src.plan === "default") {
    delete next[templateId];
  } else {
    Object.assign(next, patch.value);
  }

  const json = serializeTemplateProductPlanOverrides(next);

  try {
    await prisma.siteSettings.upsert({
      where: { id: "site" },
      create: {
        id: "site",
        templateProductPlanOverrides: json as Prisma.InputJsonValue,
      },
      update: {
        templateProductPlanOverrides: json as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ ok: true, plan: next[templateId] ?? getDefaultPlanLabel(templateId) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update template plan" }, { status: 500 });
  }
}

function getDefaultPlanLabel(templateId: string): string {
  const t = ALL_TEMPLATES.find((x) => x.id === templateId);
  return t ? "default" : "unknown";
}
