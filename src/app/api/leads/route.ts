import { NextResponse } from "next/server";

import { dhakaMidnightForCalendarDate } from "@/lib/dhaka-date";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  try {
    const leads = await prisma.lead.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(leads);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

function requiredTrimmedString(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== "string") {
    return null;
  }
  const s = value.trim();
  return s.length > 0 ? s : null;
}

/** undefined = omit; null or trimmed empty = store null; non-empty = trimmed string */
function optionalNullableTrimmedString(
  value: unknown,
  field: string,
):
  | { ok: true; value: string | null | undefined }
  | { ok: false; error: string } {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }
  if (value === null) {
    return { ok: true, value: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: `${field} must be a string` };
  }
  const s = value.trim();
  return { ok: true, value: s.length > 0 ? s : null };
}

function optionalNullablePositiveInt(
  value: unknown,
  field: string,
):
  | { ok: true; value: number | null | undefined }
  | { ok: false; error: string } {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }
  if (value === null) {
    return { ok: true, value: null };
  }
  if (typeof value === "string") {
    const t = value.trim();
    if (t === "") return { ok: true, value: null };
    const n = Number.parseInt(t, 10);
    if (!Number.isFinite(n) || String(n) !== t.replace(/^\+/, "")) {
      return { ok: false, error: `${field} must be a positive integer when provided` };
    }
    if (n < 1) {
      return { ok: false, error: `${field} must be at least 1 when provided` };
    }
    return { ok: true, value: n };
  }
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 1) {
      return { ok: false, error: `${field} must be a positive integer when provided` };
    }
    return { ok: true, value };
  }
  return { ok: false, error: `${field} must be a number, string, null, or omitted` };
}

export async function POST(request: Request) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 },
    );
  }

  const raw = body as Record<string, unknown>;
  const name = requiredTrimmedString(raw.name);
  const phone = requiredTrimmedString(raw.phone);
  const source = requiredTrimmedString(raw.source);

  if (!name || !phone || !source) {
    return NextResponse.json(
      { error: "name, phone, and source are required non-empty strings" },
      { status: 400 },
    );
  }

  const emailParsed = optionalNullableTrimmedString(raw.email, "email");
  if (!emailParsed.ok) {
    return NextResponse.json({ error: emailParsed.error }, { status: 400 });
  }
  const notesParsed = optionalNullableTrimmedString(raw.notes, "notes");
  if (!notesParsed.ok) {
    return NextResponse.json({ error: notesParsed.error }, { status: 400 });
  }

  const productNameParsed = optionalNullableTrimmedString(raw.productName, "productName");
  if (!productNameParsed.ok) {
    return NextResponse.json({ error: productNameParsed.error }, { status: 400 });
  }
  const variantNameParsed = optionalNullableTrimmedString(raw.variantName, "variantName");
  if (!variantNameParsed.ok) {
    return NextResponse.json({ error: variantNameParsed.error }, { status: 400 });
  }

  const quantityParsed = optionalNullablePositiveInt(raw.quantity, "quantity");
  if (!quantityParsed.ok) {
    return NextResponse.json({ error: quantityParsed.error }, { status: 400 });
  }

  const rawFollowUp = raw.followUpDate;
  let followUpDate: Date | null | undefined;
  if (rawFollowUp === undefined) {
    followUpDate = undefined;
  } else if (rawFollowUp === null) {
    followUpDate = null;
  } else if (typeof rawFollowUp === "string" && rawFollowUp.trim() === "") {
    followUpDate = null;
  } else if (typeof rawFollowUp !== "string") {
    return NextResponse.json(
      { error: "followUpDate must be a string, null, or omitted" },
      { status: 400 },
    );
  } else {
    const parsed = dhakaMidnightForCalendarDate(rawFollowUp);
    if (!parsed) {
      return NextResponse.json(
        { error: "followUpDate must be YYYY-MM-DD when provided" },
        { status: 400 },
      );
    }
    followUpDate = parsed;
  }

  try {
    const lead = await prisma.lead.create({
      data: {
        tenantId,
        name,
        phone,
        source,
        status: "NEW",
        ...(emailParsed.value !== undefined ? { email: emailParsed.value } : {}),
        ...(productNameParsed.value !== undefined ? { productName: productNameParsed.value } : {}),
        ...(variantNameParsed.value !== undefined ? { variantName: variantNameParsed.value } : {}),
        ...(quantityParsed.value !== undefined ? { quantity: quantityParsed.value } : {}),
        ...(notesParsed.value !== undefined ? { notes: notesParsed.value } : {}),
        ...(followUpDate !== undefined ? { followUpDate } : {}),
      },
    });
    return NextResponse.json(lead, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}
