import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

type RawItem = {
  productName?: unknown;
  variantName?: unknown;
  quantity?: unknown;
};

function parseItems(raw: unknown): {
  items: { productName: string; variantName: string | null; quantity: number }[];
} {
  if (!Array.isArray(raw)) return { items: [] };
  const items: { productName: string; variantName: string | null; quantity: number }[] = [];
  for (const el of raw) {
    if (!el || typeof el !== "object" || Array.isArray(el)) continue;
    const o = el as RawItem;
    const productName = typeof o.productName === "string" ? o.productName.trim() : "";
    if (!productName) continue;
    const variantName =
      o.variantName == null
        ? null
        : typeof o.variantName === "string"
          ? o.variantName.trim() || null
          : null;
    const q = o.quantity;
    const quantity =
      typeof q === "number" && Number.isInteger(q) && q > 0 && q <= 9999
        ? q
        : typeof q === "string" && /^\d+$/.test(q.trim())
          ? Math.min(9999, Math.max(1, Number.parseInt(q.trim(), 10)))
          : 1;
    items.push({ productName, variantName, quantity });
  }
  return { items };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const landingPageId = typeof b.landingPageId === "string" ? b.landingPageId.trim() : "";
  const phone = typeof b.phone === "string" ? b.phone.trim() : "";
  const nameRaw = typeof b.name === "string" ? b.name.trim() : "";
  const name = nameRaw.length > 0 ? nameRaw : "—";
  const address = typeof b.address === "string" ? b.address.trim() : "";
  const notesExtra = typeof b.notes === "string" ? b.notes.trim() : "";

  if (!landingPageId) {
    return NextResponse.json({ error: "landingPageId is required" }, { status: 400 });
  }
  if (!phone || digitCount(phone) < 6) {
    return NextResponse.json(
      { error: "phone is required and must contain at least 6 digits" },
      { status: 400 },
    );
  }

  const lp = await prisma.landingPage.findUnique({
    where: { id: landingPageId },
    select: {
      id: true,
      isPublished: true,
      tenantId: true,
      title: true,
      product: { select: { name: true } },
    },
  });

  if (!lp?.isPublished) {
    return NextResponse.json({ error: "Landing page not found" }, { status: 404 });
  }

  const { items } = parseItems(b.items);
  const first = items[0];
  const productName = first?.productName ?? lp.product?.name ?? null;
  const variantName = first?.variantName ?? null;
  const quantity = first?.quantity ?? null;

  const cartLines =
    items.length > 0
      ? items
          .map(
            (it) =>
              `  - ${it.productName}${it.variantName ? ` (${it.variantName})` : ""} × ${it.quantity}`,
          )
          .join("\n")
      : "";

  const noteParts = [
    "Abandoned checkout — order not completed.",
    address ? `Address:\n${address}` : null,
    cartLines ? `Cart:\n${cartLines}` : null,
    notesExtra ? `Customer notes:\n${notesExtra}` : null,
    lp.title ? `Landing page: ${lp.title}` : null,
  ].filter(Boolean);

  const notes = noteParts.join("\n\n");

  try {
    await prisma.lead.create({
      data: {
        tenantId: lp.tenantId,
        name,
        phone,
        source: "Landing checkout (abandoned)",
        productName,
        variantName,
        quantity,
        notes,
        status: "NEW",
        landingPageId: lp.id,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
