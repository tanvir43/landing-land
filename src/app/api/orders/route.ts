import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireTenantScopedAdmin } from "@/lib/api-helpers";
import { resolveTenantId } from "@/lib/tenant";
import { serializeOrder } from "@/lib/serialize";
import {
  decimalToNumber,
  parseVariants,
  type OrderLineItem,
  type OrderLineItemItemType,
} from "@/lib/types";
import { getOrCreateSiteSettings } from "@/lib/settings";
import { resolveUpsellOffer } from "@/lib/upsell-pricing.server";
import { mainProductUnitPrice } from "@/lib/upsell-pricing";
import { parseDeliveryZoneKey } from "@/lib/delivery-zones";
import { getPublishedThemeAccess } from "@/lib/template-entitlements";

const ALLOWED_PAYMENT = new Set(["cod", "bkash", "nagad", "online"]);
const EDUCATIONAL_TEMPLATE_ID = "educational-book-commerce";

type OrderItemInput = {
  productId: string;
  variantLabel?: string | null;
  quantity: number;
  itemType?: OrderLineItemItemType;
  upsellRuleId?: string;
};

type BuildLineItemsResult =
  | { ok: true; lineItems: OrderLineItem[]; subtotal: number }
  | { ok: false; error: string };

function parseQuantity(raw: unknown): number | null {
  if (typeof raw !== "number" || raw < 1 || !Number.isFinite(raw)) return null;
  return Math.min(999, Math.floor(raw));
}

function parseOrderItemInput(raw: unknown): OrderItemInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const productId = typeof r.productId === "string" ? r.productId.trim() : "";
  const quantity = parseQuantity(r.quantity);
  if (!productId || quantity === null) return null;

  const item: OrderItemInput = { productId, quantity };
  if (r.variantLabel != null && String(r.variantLabel).trim() !== "") {
    item.variantLabel = String(r.variantLabel);
  }
  if (r.itemType === "main" || r.itemType === "upsell") {
    item.itemType = r.itemType;
  }
  if (typeof r.upsellRuleId === "string" && r.upsellRuleId.trim() !== "") {
    item.upsellRuleId = r.upsellRuleId.trim();
  }
  return item;
}

function productTenantMismatch(
  productTenantId: string | null,
  orderTenantId: string,
): boolean {
  return Boolean(productTenantId && productTenantId !== orderTenantId);
}

async function buildLegacyLineItems(
  inputs: OrderItemInput[],
  orderTenantId: string,
  landingProductId: string | null,
): Promise<BuildLineItemsResult> {
  for (const raw of inputs) {
    if (raw.itemType === "upsell" || raw.upsellRuleId) {
      return { ok: false, error: "Upsell items are not supported for this landing page" };
    }
  }

  const lineItems: OrderLineItem[] = [];
  let subtotal = 0;

  for (const raw of inputs) {
    const product = await prisma.product.findUnique({
      where: { id: raw.productId },
    });
    if (!product || !product.isActive) {
      return {
        ok: false,
        error: `Product not available: ${raw.productId}`,
      };
    }
    if (productTenantMismatch(product.tenantId, orderTenantId)) {
      return { ok: false, error: "Product not available for this storefront" };
    }
    if (landingProductId != null && product.id !== landingProductId) {
      return {
        ok: false,
        error: "Order items must match the campaign product for this landing page",
      };
    }
    const qty = raw.quantity;
    if (product.stock < qty) {
      return { ok: false, error: `Insufficient stock for ${product.name}` };
    }

    const variants = parseVariants(product.variants);
    const variantLabel =
      raw.variantLabel != null && String(raw.variantLabel).trim() !== ""
        ? String(raw.variantLabel)
        : null;
    const unit = mainProductUnitPrice(
      {
        price: decimalToNumber(product.price),
        discountPrice:
          product.discountPrice != null ? decimalToNumber(product.discountPrice) : null,
        variants,
      },
      variantLabel,
    );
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

  return { ok: true, lineItems, subtotal };
}

async function buildEducationalLineItems(
  inputs: OrderItemInput[],
  orderTenantId: string,
  landingProductId: string,
): Promise<BuildLineItemsResult> {
  const mainInputs: OrderItemInput[] = [];
  const upsellInputs: OrderItemInput[] = [];

  for (const raw of inputs) {
    const isUpsellLine =
      raw.itemType === "upsell" || Boolean(raw.upsellRuleId);

    if (isUpsellLine) {
      if (raw.itemType === "main") {
        return {
          ok: false,
          error: "Invalid line item: upsellRuleId cannot be set on a main item",
        };
      }
      if (!raw.upsellRuleId) {
        return { ok: false, error: "upsellRuleId is required for upsell line items" };
      }
      upsellInputs.push({ ...raw, itemType: "upsell" });
      continue;
    }

    const inferredMain =
      raw.itemType === "main" ||
      (raw.itemType !== "upsell" && raw.productId === landingProductId);

    if (inferredMain) {
      mainInputs.push({ ...raw, itemType: "main" });
    } else {
      return {
        ok: false,
        error: "Invalid line item: product does not match campaign or missing upsellRuleId",
      };
    }
  }

  if (mainInputs.length !== 1) {
    return { ok: false, error: "Exactly one main product line is required" };
  }

  const mainInput = mainInputs[0]!;
  if (mainInput.productId !== landingProductId) {
    return { ok: false, error: "Main product must match the landing page product" };
  }

  const ruleIds = upsellInputs.map((u) => u.upsellRuleId!);
  if (new Set(ruleIds).size !== ruleIds.length) {
    return { ok: false, error: "Duplicate upsell selection" };
  }

  const lineItems: OrderLineItem[] = [];
  let subtotal = 0;

  const mainProduct = await prisma.product.findUnique({
    where: { id: landingProductId },
  });
  if (!mainProduct || !mainProduct.isActive) {
    return { ok: false, error: "Main product not available" };
  }
  if (productTenantMismatch(mainProduct.tenantId, orderTenantId)) {
    return { ok: false, error: "Product not available for this storefront" };
  }
  if (mainProduct.stock < mainInput.quantity) {
    return { ok: false, error: `Insufficient stock for ${mainProduct.name}` };
  }

  const mainVariants = parseVariants(mainProduct.variants);
  const mainVariantLabel =
    mainInput.variantLabel != null && String(mainInput.variantLabel).trim() !== ""
      ? String(mainInput.variantLabel)
      : null;
  const mainUnit = mainProductUnitPrice(
    {
      price: decimalToNumber(mainProduct.price),
      discountPrice:
        mainProduct.discountPrice != null ? decimalToNumber(mainProduct.discountPrice) : null,
      variants: mainVariants,
    },
    mainVariantLabel,
  );
  subtotal += mainUnit * mainInput.quantity;
  lineItems.push({
    productId: mainProduct.id,
    productName: mainProduct.name,
    productNameEn: mainProduct.nameEn,
    variantLabel: mainVariantLabel,
    quantity: mainInput.quantity,
    unitPrice: mainUnit,
    itemType: "main",
  });

  if (upsellInputs.length > 0) {
    const rules = await prisma.productUpsell.findMany({
      where: {
        id: { in: ruleIds },
        mainProductId: landingProductId,
        tenantId: orderTenantId,
      },
      include: { upsellProduct: true },
    });
    const ruleById = new Map(rules.map((rule) => [rule.id, rule]));

    for (const upsellInput of upsellInputs) {
      const rule = ruleById.get(upsellInput.upsellRuleId!);
      if (!rule) {
        return { ok: false, error: `Invalid upsell: ${upsellInput.upsellRuleId}` };
      }
      if (upsellInput.productId !== rule.upsellProductId) {
        return { ok: false, error: "Upsell product does not match offer" };
      }

      const upsellProduct = rule.upsellProduct;
      const offer = resolveUpsellOffer(rule, upsellProduct);
      if (!offer) {
        return { ok: false, error: `Upsell not available: ${upsellProduct.name}` };
      }
      if (upsellProduct.stock < upsellInput.quantity) {
        return { ok: false, error: `Insufficient stock for ${upsellProduct.name}` };
      }

      subtotal += offer.offerPrice * upsellInput.quantity;
      lineItems.push({
        productId: upsellProduct.id,
        productName: upsellProduct.name,
        productNameEn: upsellProduct.nameEn,
        variantLabel: null,
        quantity: upsellInput.quantity,
        unitPrice: offer.offerPrice,
        itemType: "upsell",
        upsellRuleId: rule.id,
      });
    }
  }

  return { ok: true, lineItems, subtotal };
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
      deliveryZone: rawDeliveryZone,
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

    const inputs: OrderItemInput[] = [];
    for (const raw of rawItems) {
      const parsed = parseOrderItemInput(raw);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid line item" }, { status: 400 });
      }
      inputs.push(parsed);
    }

    const paymentMethod =
      typeof rawPayment === "string" && ALLOWED_PAYMENT.has(rawPayment)
        ? rawPayment
        : "cod";

    const publicTenantId = await resolveTenantId(request);
    const settings = await getOrCreateSiteSettings();
    const deliveryZone = parseDeliveryZoneKey(rawDeliveryZone);
    // Delivery charge is resolved server-side from settings (never trust a client amount).
    const deliveryCharge =
      settings.deliveryZonesEnabled && deliveryZone
        ? decimalToNumber(
            deliveryZone === "inside"
              ? settings.deliveryChargeInside
              : settings.deliveryChargeOutside,
          )
        : decimalToNumber(settings.deliveryChargeDefault);

    let resolvedLandingPageId: string | null = null;
    let landingProductId: string | null = null;
    let isEducationalCommerce = false;
    let orderTenantId: string | null = publicTenantId;

    if (rawLandingPageId != null && String(rawLandingPageId).trim() !== "") {
      const lpId = String(rawLandingPageId).trim();
      const lp = await prisma.landingPage.findUnique({ where: { id: lpId } });
      if (lp && lp.isPublished) {
        if (lp.templateId && lp.tenantId) {
          const access = await getPublishedThemeAccess(lp.tenantId, lp.templateId);
          if (!access.allowed) {
            return NextResponse.json(
              {
                error: "This landing page is no longer accepting orders.",
                code: `THEME_${access.reason.toUpperCase()}`,
              },
              { status: 403 },
            );
          }
        }
        resolvedLandingPageId = lp.id;
        landingProductId = lp.productId;
        isEducationalCommerce = lp.templateId === EDUCATIONAL_TEMPLATE_ID;
        // Orders inherit the landing page's tenant when one is attached, which keeps
        // orders scoped to the right tenant even if host-based resolution failed.
        orderTenantId = lp.tenantId ?? publicTenantId;
      }
    }

    if (!orderTenantId) {
      return NextResponse.json(
        { error: "Tenant could not be resolved from host" },
        { status: 400 },
      );
    }

    const buildResult =
      isEducationalCommerce && landingProductId
        ? await buildEducationalLineItems(inputs, orderTenantId, landingProductId)
        : await buildLegacyLineItems(inputs, orderTenantId, landingProductId);

    if (!buildResult.ok) {
      return NextResponse.json({ error: buildResult.error }, { status: 400 });
    }

    const { lineItems, subtotal } = buildResult;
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
