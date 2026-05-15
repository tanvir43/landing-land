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
    console.warn("[meta/conversions] skipped:", resolved.reason, { landingPageId });
    return NextResponse.json(
      {
        ok: false,
        reason: resolved.reason,
        /** Admin hint — not an exhaustive checklist. */
        hints: {
          not_found: "landingPageId does not match a row in the database.",
          unpublished: "Landing exists but isPublished is false — publish the page.",
          no_pixel:
            "No Meta pixel id resolved (Marketing default + Enable Meta Pixel, or page custom pixel, or default id for CAPI-only).",
          no_token:
            "No Conversions API token (tenant Marketing token + Enable CAPI, or page token) or landing has Conversions API disabled.",
        }[resolved.reason],
      },
      { status: 422 },
    );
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
    console.warn("[meta/conversions] graph error:", result.status, result.detail);
    return NextResponse.json(
      {
        ok: false,
        error: "meta_graph_error",
        status: result.status,
        detail:
          typeof result.detail === "string"
            ? result.detail.length > 600
              ? `${result.detail.slice(0, 600)}…`
              : result.detail
            : undefined,
        graph: result.graph,
      },
      { status: 502 },
    );
  }

  const testSent = Boolean(testEventCode?.trim());
  return NextResponse.json({
    ok: true,
    meta: {
      ...result.graph,
      test_event_code_sent: testSent,
      hint: testSent
        ? undefined
        : "No test_event_code on server — CAPI hits are production. Use META_CONVERSIONS_TEST_EVENT_CODE (or NEXT_PUBLIC_META_TEST_EVENT_CODE) to see them under Events Manager → Test events. Browser pixel off = no fbq test stream.",
    },
  });
}
