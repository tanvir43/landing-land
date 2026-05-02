import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireTenantTemplateAccessAdmin } from "@/lib/api-helpers";
import { ALL_TEMPLATES } from "@/lib/landing-templates";
import {
  extractTenantTemplateAccess,
  parseTemplateAccessOverrides,
  serializeTemplateAccessOverrides,
  validateTemplateAccessOverrides,
} from "@/lib/template-access-plan";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const TEMPLATE_IDS = new Set(ALL_TEMPLATES.map((t) => t.id));

function readSettingsObject(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return { ...(raw as Record<string, unknown>) };
  }
  return {};
}

export async function GET(_request: Request, context: Ctx) {
  const { id } = await context.params;
  const { session, response } = await requireTenantTemplateAccessAdmin(id);
  if (!session) return response;

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    select: { id: true, name: true, slug: true, settings: true },
  });
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    tenantId: tenant.id,
    name: tenant.name,
    slug: tenant.slug,
    templateAccess: extractTenantTemplateAccess(tenant.settings),
  });
}

export async function PATCH(request: Request, context: Ctx) {
  const { id } = await context.params;
  const { session, response } = await requireTenantTemplateAccessAdmin(id);
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const raw =
    body && typeof body === "object" && !Array.isArray(body) && "templateAccess" in body
      ? (body as { templateAccess: unknown }).templateAccess
      : body;

  const parsed = parseTemplateAccessOverrides(raw);
  const validated = validateTemplateAccessOverrides(parsed, TEMPLATE_IDS, { allowPlans: false });
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const fragment = serializeTemplateAccessOverrides(validated.normalized);

  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id },
      select: { settings: true },
    });
    if (!tenant) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const nextSettings = readSettingsObject(tenant.settings);
    if (Object.keys(fragment).length === 0) {
      delete nextSettings.templateAccess;
    } else {
      nextSettings.templateAccess = fragment;
    }

    await prisma.tenant.update({
      where: { id },
      data: { settings: nextSettings as Prisma.InputJsonValue },
    });

    return NextResponse.json({ ok: true, templateAccess: validated.normalized });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update tenant template access" }, { status: 500 });
  }
}
