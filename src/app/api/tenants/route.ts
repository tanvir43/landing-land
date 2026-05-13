import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET() {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { adminUsers: true, products: true, landingPages: true } } },
  });

  return NextResponse.json(
    tenants.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      plan: t.plan,
      isActive: t.isActive,
      customDomain: t.customDomain,
      branding: t.branding,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      counts: t._count,
    })),
  );
}

export async function POST(request: Request) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  try {
    const body = await request.json();
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const plan = typeof body.plan === "string" && body.plan.trim() ? body.plan.trim() : "free";

    if (!slug || !name) {
      return NextResponse.json({ error: "slug and name are required" }, { status: 400 });
    }
    if (!SLUG_RE.test(slug)) {
      return NextResponse.json(
        { error: "slug must be lowercase letters, numbers, and hyphens only" },
        { status: 400 },
      );
    }

    const tenant = await prisma.tenant.create({
      data: {
        slug,
        name,
        plan,
        isActive: body.isActive === false ? false : true,
        branding:
          body.branding && typeof body.branding === "object" && !Array.isArray(body.branding)
            ? (body.branding as Prisma.InputJsonValue)
            : {},
      },
    });

    return NextResponse.json({ id: tenant.id, slug: tenant.slug, name: tenant.name }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to create tenant" }, { status: 500 });
  }
}
