import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Unlocks the premium landing-page template tier for a tenant.
 *
 * TODO(payment): this is a stub — no bKash/SSLCommerz/etc. integration yet.
 * It simply flips `premiumThemesUnlocked` once the caller asserts
 * `{ confirmed: true }`. When a real payment flow lands, verify the
 * transaction server-side before setting the flag.
 */
export async function POST(request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id } = await context.params;

  let body: { confirmed?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.confirmed !== true) {
    return NextResponse.json(
      { error: "Unlock must be explicitly confirmed", code: "CONFIRMATION_REQUIRED" },
      { status: 400 },
    );
  }

  try {
    const tenant = await prisma.tenant.update({
      where: { id },
      data: {
        premiumThemesUnlocked: true,
        premiumUnlockedAt: new Date(),
      },
      select: {
        id: true,
        slug: true,
        premiumThemesUnlocked: true,
        premiumUnlockedAt: true,
      },
    });

    return NextResponse.json({
      id: tenant.id,
      slug: tenant.slug,
      premiumThemesUnlocked: tenant.premiumThemesUnlocked,
      premiumUnlockedAt: tenant.premiumUnlockedAt,
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json(
      { error: "Failed to unlock premium themes" },
      { status: 500 },
    );
  }
}
