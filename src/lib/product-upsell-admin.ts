import type {
  Product,
  ProductUpsell,
  ProductUpsellDiscountType,
  ProductUpsellDisplayType,
} from "@/generated/prisma/client";
import {
  isUpsellOfferEligible,
  resolveUpsellOfferPricing,
} from "@/lib/upsell-pricing.server";
import { decimalToNumber } from "@/lib/types";

export const MAX_UPSELL_RULES_PER_PRODUCT = 6;

const DISCOUNT_TYPES = new Set<ProductUpsellDiscountType>(["none", "fixed", "percent"]);
const DISPLAY_TYPES = new Set<ProductUpsellDisplayType>(["list", "card", "carousel"]);

export type UpsellProductSnapshot = Pick<
  Product,
  "id" | "name" | "nameEn" | "images" | "isActive" | "stock" | "price" | "discountPrice"
>;

export function serializeProductUpsell(
  rule: ProductUpsell,
  upsellProduct: UpsellProductSnapshot,
) {
  const price = decimalToNumber(upsellProduct.price);
  const discountPrice =
    upsellProduct.discountPrice != null ? decimalToNumber(upsellProduct.discountPrice) : null;
  const ruleDiscountValue =
    rule.discountValue != null ? decimalToNumber(rule.discountValue) : null;

  const offerEligible = isUpsellOfferEligible(
    { isActive: rule.isActive },
    { isActive: upsellProduct.isActive, stock: upsellProduct.stock },
  );

  const pricing = resolveUpsellOfferPricing(
    { price, discountPrice },
    { discountType: rule.discountType, discountValue: ruleDiscountValue },
  );

  const warnings: string[] = [];
  if (!upsellProduct.isActive) warnings.push("upsell_product_inactive");
  if (upsellProduct.stock <= 0) warnings.push("upsell_product_out_of_stock");

  return {
    id: rule.id,
    tenantId: rule.tenantId,
    mainProductId: rule.mainProductId,
    upsellProductId: rule.upsellProductId,
    priority: rule.priority,
    benefitBn: rule.benefitBn,
    benefitEn: rule.benefitEn,
    discountType: rule.discountType,
    discountValue: ruleDiscountValue,
    displayType: rule.displayType,
    defaultSelected: rule.defaultSelected,
    isActive: rule.isActive,
    createdAt: rule.createdAt.toISOString(),
    updatedAt: rule.updatedAt.toISOString(),
    upsellProduct: {
      id: upsellProduct.id,
      name: upsellProduct.name,
      nameEn: upsellProduct.nameEn,
      images: upsellProduct.images,
      isActive: upsellProduct.isActive,
      stock: upsellProduct.stock,
      price,
      discountPrice,
    },
    pricing,
    offerEligible,
    warnings,
  };
}

export type ParsedUpsellRuleInput = {
  upsellProductId: string;
  benefitBn: string;
  benefitEn: string | null;
  priority: number;
  discountType: ProductUpsellDiscountType;
  discountValue: number | null;
  displayType: ProductUpsellDisplayType;
  defaultSelected: boolean;
  isActive: boolean;
};

type ParseResult =
  | { ok: true; data: ParsedUpsellRuleInput }
  | { ok: false; error: string };

function parseOptionalString(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  return null;
}

function parseDiscountValue(
  discountType: ProductUpsellDiscountType,
  value: unknown,
): number | null | undefined {
  if (discountType === "none") return null;
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return num;
}

function validateDiscountValue(
  discountType: ProductUpsellDiscountType,
  discountValue: number | null,
): string | null {
  if (discountType === "none") return null;
  if (discountValue == null || Number.isNaN(discountValue)) {
    return "discountValue is required when discountType is fixed or percent";
  }
  if (discountType === "fixed" && discountValue < 0) {
    return "discountValue must be zero or positive for fixed discounts";
  }
  if (discountType === "percent" && (discountValue < 0 || discountValue > 100)) {
    return "discountValue must be between 0 and 100 for percent discounts";
  }
  return null;
}

export function validateUpsellDiscountPair(
  discountType: ProductUpsellDiscountType,
  discountValue: number | null,
): string | null {
  return validateDiscountValue(discountType, discountValue);
}

/** Parse and validate a create payload (all required fields). */
export function parseCreateUpsellBody(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const raw = body as Record<string, unknown>;

  const upsellProductId =
    typeof raw.upsellProductId === "string" ? raw.upsellProductId.trim() : "";
  if (!upsellProductId) {
    return { ok: false, error: "upsellProductId is required" };
  }

  const benefitBn = typeof raw.benefitBn === "string" ? raw.benefitBn.trim() : "";
  if (!benefitBn) {
    return { ok: false, error: "benefitBn is required" };
  }

  const discountTypeRaw =
    typeof raw.discountType === "string" ? raw.discountType : "none";
  if (!DISCOUNT_TYPES.has(discountTypeRaw as ProductUpsellDiscountType)) {
    return { ok: false, error: "discountType must be none, fixed, or percent" };
  }
  const discountType = discountTypeRaw as ProductUpsellDiscountType;

  const discountValue = parseDiscountValue(discountType, raw.discountValue);
  if (discountValue === null && discountType !== "none") {
    return { ok: false, error: "discountValue is required when discountType is fixed or percent" };
  }
  const discountErr = validateDiscountValue(discountType, discountValue ?? null);
  if (discountErr) return { ok: false, error: discountErr };

  const displayTypeRaw =
    typeof raw.displayType === "string" ? raw.displayType : "carousel";
  if (!DISPLAY_TYPES.has(displayTypeRaw as ProductUpsellDisplayType)) {
    return { ok: false, error: "displayType must be list, card, or carousel" };
  }

  const priority = raw.priority != null ? Number(raw.priority) : 100;
  if (!Number.isFinite(priority)) {
    return { ok: false, error: "priority must be a number" };
  }

  return {
    ok: true,
    data: {
      upsellProductId,
      benefitBn,
      benefitEn: parseOptionalString(raw.benefitEn) ?? null,
      priority: Math.trunc(priority),
      discountType,
      discountValue: discountValue ?? null,
      displayType: displayTypeRaw as ProductUpsellDisplayType,
      defaultSelected: Boolean(raw.defaultSelected ?? false),
      isActive: raw.isActive === undefined ? true : Boolean(raw.isActive),
    },
  };
}

/** Parse and validate a partial update payload. */
export function parseUpdateUpsellBody(body: unknown): ParseResult | { ok: true; data: Partial<ParsedUpsellRuleInput> } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const raw = body as Record<string, unknown>;
  const data: Partial<ParsedUpsellRuleInput> = {};

  if ("upsellProductId" in raw) {
    const upsellProductId =
      typeof raw.upsellProductId === "string" ? raw.upsellProductId.trim() : "";
    if (!upsellProductId) {
      return { ok: false, error: "upsellProductId cannot be empty" };
    }
    data.upsellProductId = upsellProductId;
  }

  if ("benefitBn" in raw) {
    const benefitBn = typeof raw.benefitBn === "string" ? raw.benefitBn.trim() : "";
    if (!benefitBn) return { ok: false, error: "benefitBn cannot be empty" };
    data.benefitBn = benefitBn;
  }

  if ("benefitEn" in raw) {
    data.benefitEn = parseOptionalString(raw.benefitEn) ?? null;
  }

  if ("priority" in raw) {
    const priority = Number(raw.priority);
    if (!Number.isFinite(priority)) {
      return { ok: false, error: "priority must be a number" };
    }
    data.priority = Math.trunc(priority);
  }

  if ("displayType" in raw) {
    const displayTypeRaw = typeof raw.displayType === "string" ? raw.displayType : "";
    if (!DISPLAY_TYPES.has(displayTypeRaw as ProductUpsellDisplayType)) {
      return { ok: false, error: "displayType must be list, card, or carousel" };
    }
    data.displayType = displayTypeRaw as ProductUpsellDisplayType;
  }

  if ("defaultSelected" in raw) {
    data.defaultSelected = Boolean(raw.defaultSelected);
  }

  if ("isActive" in raw) {
    data.isActive = Boolean(raw.isActive);
  }

  const discountType =
    "discountType" in raw && typeof raw.discountType === "string"
      ? (raw.discountType as ProductUpsellDiscountType)
      : undefined;

  if (discountType !== undefined && !DISCOUNT_TYPES.has(discountType)) {
    return { ok: false, error: "discountType must be none, fixed, or percent" };
  }
  if (discountType !== undefined) {
    data.discountType = discountType;
  }

  if ("discountValue" in raw || discountType !== undefined) {
    const effectiveType = discountType ?? "none";
    const discountValue = parseDiscountValue(effectiveType, raw.discountValue);
    if (discountValue === null && effectiveType !== "none" && "discountValue" in raw) {
      return { ok: false, error: "discountValue is required when discountType is fixed or percent" };
    }
    if (discountValue !== undefined) {
      data.discountValue = discountValue;
    } else if (discountType === "none") {
      data.discountValue = null;
    }
  }

  if (data.discountType === "none") {
    data.discountValue = null;
  } else if (data.discountValue !== undefined && data.discountType != null) {
    const discountErr = validateDiscountValue(data.discountType, data.discountValue);
    if (discountErr) return { ok: false, error: discountErr };
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "No valid fields to update" };
  }

  return { ok: true, data };
}

export const upsellProductSelect = {
  id: true,
  name: true,
  nameEn: true,
  images: true,
  isActive: true,
  stock: true,
  price: true,
  discountPrice: true,
} as const;
