import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin, tenantMayDelete } from "@/lib/api-helpers";
import { authOptions } from "@/lib/auth-options";
import { resolveTenantId } from "@/lib/tenant";
import { serializeProduct } from "@/lib/serialize";
import { parseVariants } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Ctx) {
  const { id } = await context.params;
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    const { tenantId, response } = await requireTenantScopedAdmin();
    if (!tenantId) return response!;
    const product = await prisma.product.findFirst({
      where: { id, tenantId },
    });
    if (!product) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(serializeProduct(product));
  }

  const tenantId = await resolveTenantId(request);
  const product = await prisma.product.findFirst({
    where: { id, tenantId, isActive: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(serializeProduct(product));
}

export async function PUT(request: Request, context: Ctx) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  const { id } = await context.params;

  const existing = await prisma.product.findFirst({ where: { id, tenantId } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const {
      name,
      nameEn,
      description,
      images,
      price,
      discountPrice,
      variants,
      category,
      isActive,
      displayOrder,
      stock,
    } = body;

    if (!name || !nameEn || typeof price !== "number") {
      return NextResponse.json(
        { error: "name, nameEn, and price are required" },
        { status: 400 },
      );
    }

    const variantList = Array.isArray(variants) ? variants : [];
    const normalizedVariants = parseVariants(variantList);

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: String(name),
        nameEn: String(nameEn),
        description: String(description ?? ""),
        images: Array.isArray(images) ? images.map(String) : [],
        price: Number(price),
        discountPrice:
          discountPrice != null && discountPrice !== "" && !Number.isNaN(Number(discountPrice))
            ? Number(discountPrice)
            : null,
        variants: normalizedVariants.length ? normalizedVariants : variantList,
        category: String(category ?? ""),
        isActive: Boolean(isActive ?? true),
        displayOrder: Number(displayOrder ?? 0),
        stock: Number(stock ?? 0),
      },
    });
    return NextResponse.json(serializeProduct(product));
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId, role, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;
  if (!tenantMayDelete(role)) {
    return NextResponse.json(
      { error: "Only the tenant super admin or platform admin can delete" },
      { status: 403 },
    );
  }
  const { id } = await context.params;

  const existing = await prisma.product.findFirst({ where: { id, tenantId } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
