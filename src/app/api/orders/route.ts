import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { resolveTenantId } from "@/lib/tenant";
import { serializeOrder } from "@/lib/serialize";
import { decimalToNumber, parseVariants, type OrderLineItem } from "@/lib/types";
import { getOrCreateSiteSettings } from "@/lib/settings";

const ALLOWED_PAYMENT = new Set(["cod", "bkash", "nagad", "online"]);

type OrderItemInput = {
  productId: string;
  variantLabel?: string | null;
  quantity: number;
};

function effectiveUnitPrice(
  price: number,
  discountPrice: number | null,
  variants: { label: string; price: number }[],
  variantLabel: string | null,
): number {
  if (variantLabel) {
    const v = variants.find((x) => x.label === variantLabel);
    if (v) return v.price;
  }
  if (discountPrice != null && discountPrice > 0) return discountPrice;
  return price;
}

export async function GET(request: Request) {
  const { tenantId, response } = await requireTenantScopedAdmin();
  if (!tenantId) return response!;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const orders = await prisma.order.findMany({
    where: {
      tenantId,
      ...(status && status !== "all" ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  return NextResponse.json(orders.map(serializeOrder));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerAddress,
      items: rawItems,
      notes,
      paymentMethod: rawPayment,
      landingPageId: rawLandingPageId,
    } = body;

    if (!customerName || !customerPhone || !customerAddress) {
      return NextResponse.json(
        { error: "customerName, customerPhone, and customerAddress are required" },
        { status: 400 },
      );
    }
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json({ error: "items array required" }, { status: 400 });
    }

    const paymentMethod =
      typeof rawPayment === "string" && ALLOWED_PAYMENT.has(rawPayment)
        ? rawPayment
        : "cod";

    const publicTenantId = await resolveTenantId(request);
    const settings = await getOrCreateSiteSettings();
    const deliveryCharge = decimalToNumber(settings.deliveryChargeDefault);

    let resolvedLandingPageId: string | null = null;
    let landingProductId: string | null = null;
    let orderTenantId: string | null = publicTenantId;
    if (rawLandingPageId != null && String(rawLandingPageId).trim() !== "") {
      const lpId = String(rawLandingPageId).trim();
      const lp = await prisma.landingPage.findUnique({ where: { id: lpId } });
      if (lp && lp.isPublished) {
        resolvedLandingPageId = lp.id;
        landingProductId = lp.productId;
        // Orders inherit the landing page's tenant when one is attached, which keeps
        // orders scoped to the right tenant even if host-based resolution failed.
        orderTenantId = lp.tenantId ?? publicTenantId;
      }
    }

    const lineItems: OrderLineItem[] = [];
    let subtotal = 0;

    for (const raw of rawItems as OrderItemInput[]) {
      if (!raw?.productId || typeof raw.quantity !== "number" || raw.quantity < 1) {
        return NextResponse.json({ error: "Invalid line item" }, { status: 400 });
      }
      const product = await prisma.product.findUnique({
        where: { id: raw.productId },
      });
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product not available: ${raw.productId}` },
          { status: 400 },
        );
      }
      if (orderTenantId && product.tenantId && product.tenantId !== orderTenantId) {
        return NextResponse.json({ error: "Product not available for this storefront" }, { status: 400 });
      }
      if (landingProductId != null && product.id !== landingProductId) {
        return NextResponse.json(
          { error: "Order items must match the campaign product for this landing page" },
          { status: 400 },
        );
      }
      const variants = parseVariants(product.variants);
      const variantLabel =
        raw.variantLabel != null && String(raw.variantLabel).trim() !== ""
          ? String(raw.variantLabel)
          : null;
      const unit = effectiveUnitPrice(
        decimalToNumber(product.price),
        product.discountPrice != null ? decimalToNumber(product.discountPrice) : null,
        variants,
        variantLabel,
      );
      const qty = Math.min(999, Math.floor(raw.quantity));
      subtotal += unit * qty;
      lineItems.push({
        productId: product.id,
        productName: product.name,
        productNameEn: product.nameEn,
        variantLabel,
        quantity: qty,
        unitPrice: unit,
      });
    }

    if (!orderTenantId) {
      return NextResponse.json(
        { error: "Tenant could not be resolved from host" },
        { status: 400 },
      );
    }

    const totalAmount = subtotal + deliveryCharge;
    const orderNumber = `MSL-${Date.now().toString(36).toUpperCase()}`;

    const order = await prisma.order.create({
      data: {
        tenantId: orderTenantId,
        orderNumber,
        customerName: String(customerName).trim(),
        customerPhone: String(customerPhone).trim(),
        customerAddress: String(customerAddress).trim(),
        items: lineItems,
        totalAmount,
        deliveryCharge,
        paymentMethod,
        status: "pending",
        notes: notes ? String(notes).trim() : null,
        landingPageId: resolvedLandingPageId,
      },
    });

    return NextResponse.json(serializeOrder(order), { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
