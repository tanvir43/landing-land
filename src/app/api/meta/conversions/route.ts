import { NextResponse } from "next/server";
import { resolveLandingCapiContext } from "@/lib/meta-capi/resolve-landing-capi";
import { sendMetaConversionEvent } from "@/lib/meta-capi/send-conversion-event";
import type { MetaCapiStandardEvent } from "@/lib/meta-capi/send-conversion-event";

export const dynamic = "force-dynamic";

function clientIp(request: Request): string | undefined {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || undefined;
  return request.headers.get("x-real-ip") ?? undefined;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const landingPageId = typeof b.landingPageId === "string" ? b.landingPageId.trim() : "";
  const eventNameRaw = b.eventName;
  const eventId = typeof b.eventId === "string" ? b.eventId.trim() : "";

  if (!landingPageId || !eventId || eventId.length > 200) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (eventNameRaw !== "Purchase" && eventNameRaw !== "Lead") {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const eventName = eventNameRaw as MetaCapiStandardEvent;

  const resolved = await resolveLandingCapiContext(landingPageId);
  if (!resolved.ok) {
    return new NextResponse(null, { status: 204 });
  }

  const email = typeof b.email === "string" ? b.email : undefined;
  const phone = typeof b.phone === "string" ? b.phone : undefined;
  const value = typeof b.value === "number" && Number.isFinite(b.value) ? b.value : undefined;
  const currency =
    typeof b.currency === "string" && b.currency.length >= 3
      ? b.currency.trim().slice(0, 3).toUpperCase()
      : undefined;
  const contentIds = Array.isArray(b.contentIds)
    ? (b.contentIds.filter((x) => typeof x === "string") as string[])
    : undefined;
  const numItems =
    typeof b.numItems === "number" && Number.isFinite(b.numItems)
      ? Math.max(0, Math.floor(b.numItems))
      : undefined;
  const contentName =
    typeof b.contentName === "string" ? b.contentName.trim().slice(0, 500) : undefined;
  const eventSourceUrl =
    typeof b.eventSourceUrl === "string" ? b.eventSourceUrl.trim().slice(0, 2000) : undefined;
  const fbp = typeof b.fbp === "string" ? b.fbp.trim() : undefined;
  const fbc = typeof b.fbc === "string" ? b.fbc.trim() : undefined;

  const ua = request.headers.get("user-agent") ?? undefined;
  const ip = clientIp(request);

  const testEventCode =
    process.env.META_CONVERSIONS_TEST_EVENT_CODE?.trim() ||
    process.env.NEXT_PUBLIC_META_TEST_EVENT_CODE?.trim();

  const result = await sendMetaConversionEvent({
    pixelId: resolved.pixelId,
    accessToken: resolved.accessToken,
    eventName,
    eventId,
    eventSourceUrl,
    testEventCode: testEventCode || undefined,
    userData: {
      email,
      phone,
      clientIpAddress: ip,
      clientUserAgent: ua,
      fbp,
      fbc,
    },
    customData: {
      ...(value != null ? { value } : {}),
      ...(currency ? { currency } : {}),
      ...(contentIds?.length ? { content_ids: contentIds, content_type: "product" } : {}),
      ...(numItems != null && numItems > 0 ? { num_items: numItems } : {}),
      ...(contentName ? { content_name: contentName } : {}),
    },
  });

  if (!result.ok) {
    console.warn("[meta conversions api]", result.status, result.detail);
  }

  return NextResponse.json({ ok: true });
}
