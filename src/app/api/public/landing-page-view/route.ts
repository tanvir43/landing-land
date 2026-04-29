import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveTenantId } from "@/lib/tenant";

const MAX_SESSION_LEN = 128;

/**
 * Records a first-party page view for published landing pages.
 * POST JSON: { landingPageId: string, sessionId: string }
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const landingPageId =
    typeof body === "object" && body !== null && "landingPageId" in body
      ? String((body as { landingPageId: unknown }).landingPageId ?? "").trim()
      : "";
  const sessionId =
    typeof body === "object" && body !== null && "sessionId" in body
      ? String((body as { sessionId: unknown }).sessionId ?? "").trim()
      : "";

  if (!landingPageId || !sessionId || sessionId.length > MAX_SESSION_LEN) {
    return NextResponse.json({ error: "landingPageId and sessionId are required" }, { status: 400 });
  }

  const tenantId = await resolveTenantId(request);
  if (!tenantId) {
    return new NextResponse(null, { status: 204 });
  }

  const page = await prisma.landingPage.findFirst({
    where: { id: landingPageId, tenantId, isPublished: true },
    select: { id: true },
  });

  if (!page) {
    return new NextResponse(null, { status: 204 });
  }

  await prisma.landingPageViewEvent.create({
    data: {
      landingPageId: page.id,
      sessionId: sessionId.slice(0, MAX_SESSION_LEN),
    },
  });

  return new NextResponse(null, { status: 204 });
}
