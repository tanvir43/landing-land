import { NextResponse } from "next/server";
import { requireTenantDomainAdmin } from "@/lib/api-helpers";
import {
  getTenantDomainById,
  isTenantDomainError,
  removeTenantDomain,
  serializeTenantDomainForAdmin,
  setPrimaryTenantDomain,
} from "@/server/tenant-domains";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; domainId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const { id: tenantId, domainId } = await context.params;
  const { session, response } = await requireTenantDomainAdmin(tenantId);
  if (!session) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const setPrimary =
    typeof body === "object" &&
    body !== null &&
    "setPrimary" in body &&
    (body as { setPrimary: unknown }).setPrimary === true;

  if (!setPrimary) {
    return NextResponse.json({ error: "Only setPrimary: true is supported" }, { status: 400 });
  }

  try {
    await setPrimaryTenantDomain({ tenantId, domainId });
    const row = await getTenantDomainById(domainId, tenantId);
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(serializeTenantDomainForAdmin(row));
  } catch (e) {
    if (isTenantDomainError(e)) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to update domain" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { id: tenantId, domainId } = await context.params;
  const { session, response } = await requireTenantDomainAdmin(tenantId);
  if (!session) return response;

  try {
    const removed = await removeTenantDomain({ tenantId, domainId });
    return NextResponse.json(removed);
  } catch (e) {
    if (isTenantDomainError(e)) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to disconnect domain" }, { status: 500 });
  }
}
