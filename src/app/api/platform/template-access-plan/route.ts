import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import {
  parseTemplateAccessOverrides,
  serializeTemplateAccessOverrides,
  validateTemplateAccessOverrides,
} from "@/lib/template-access-plan";

export const dynamic = "force-dynamic";

const TEMPLATE_IDS = new Set(ALL_TEMPLATES.map((t) => t.id));

export async function GET() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const site = await prisma.siteSettings.findUnique({
    where: { id: "site" },
    select: { templateAccessPlan: true },
  });

  return NextResponse.json({
    templateAccessPlan: parseTemplateAccessOverrides(site?.templateAccessPlan),
  });
}

export async function PATCH(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const raw =
    body && typeof body === "object" && !Array.isArray(body) && "templateAccessPlan" in body
      ? (body as { templateAccessPlan: unknown }).templateAccessPlan
      : body;

  const parsed = parseTemplateAccessOverrides(raw);
  const validated = validateTemplateAccessOverrides(parsed, TEMPLATE_IDS);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const json = serializeTemplateAccessOverrides(validated.normalized);

  try {
    await prisma.siteSettings.update({
      where: { id: "site" },
      data: { templateAccessPlan: json as Prisma.InputJsonValue },
    });
    return NextResponse.json({ ok: true, templateAccessPlan: validated.normalized });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Site settings not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update template access plan" }, { status: 500 });
  }
}
