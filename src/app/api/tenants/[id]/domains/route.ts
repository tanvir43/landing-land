import { NextResponse } from "next/server";
import { requireTenantDomainAdmin } from "@/lib/api-helpers";
import {
  createPendingTenantDomain,
  isTenantDomainError,
  listTenantDomains,
  serializeTenantDomainForAdmin,
} from "@/server/tenant-domains";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { id: tenantId } = await context.params;
  const { session, response } = await requireTenantDomainAdmin(tenantId);
  if (!session) return response;

  const domains = await listTenantDomains(tenantId);
  return NextResponse.json(domains.map(serializeTenantDomainForAdmin));
}

export async function POST(request: Request, context: Ctx) {
  const { id: tenantId } = await context.params;
  const { session, response } = await requireTenantDomainAdmin(tenantId);
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const hostname =
    typeof body === "object" && body !== null && "hostname" in body
      ? (body as { hostname: unknown }).hostname
      : null;
  const makePrimary =
    typeof body === "object" &&
    body !== null &&
    "makePrimary" in body &&
    typeof (body as { makePrimary: unknown }).makePrimary === "boolean"
      ? (body as { makePrimary: boolean }).makePrimary
      : undefined;

  if (hostname == null || String(hostname).trim() === "") {
    return NextResponse.json({ error: "hostname is required" }, { status: 400 });
  }

  try {
    const created = await createPendingTenantDomain({
      tenantId,
      hostname,
      makePrimary,
    });
    const row = await listTenantDomains(tenantId).then((rows) =>
      rows.find((d) => d.id === created.id),
    );
    if (!row) {
      return NextResponse.json(created);
    }
    return NextResponse.json(serializeTenantDomainForAdmin(row), { status: 201 });
  } catch (e) {
    if (isTenantDomainError(e)) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to connect domain" }, { status: 500 });
  }
}
