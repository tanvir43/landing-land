import type { Product, Order, SiteSettings, LandingPage } from "@/generated/prisma/client";
import { sanitizeLandingTrackingJsonForClient } from "@/lib/landing-blocks";
import { decimalToNumber, parseOrderLineItems, parseVariants } from "@/lib/types";

export function serializeProduct(p: Product) {
  return {
    id: p.id,
    name: p.name,
    nameEn: p.nameEn,
    description: p.description,
    images: p.images,
    price: decimalToNumber(p.price),
    discountPrice: p.discountPrice != null ? decimalToNumber(p.discountPrice) : null,
    variants: parseVariants(p.variants),
    category: p.category,
    isActive: p.isActive,
    displayOrder: p.displayOrder,
    stock: p.stock,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function serializeOrder(o: Order) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    customerAddress: o.customerAddress,
    items: parseOrderLineItems(o.items),
    totalAmount: decimalToNumber(o.totalAmount),
    deliveryCharge: decimalToNumber(o.deliveryCharge),
    paymentMethod: o.paymentMethod,
    status: o.status,
    notes: o.notes,
    landingPageId: o.landingPageId ?? null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  };
}

export function serializeLandingPage(p: LandingPage) {
  return {
    id: p.id,
    tenantId: p.tenantId,
    slug: p.slug,
    title: p.title,
    productId: p.productId,
    templateId: p.templateId,
    isPublished: p.isPublished,
    theme: p.theme,
    seo: p.seo,
    tracking: sanitizeLandingTrackingJsonForClient(p.tracking),
    announcementBar: p.announcementBar,
    blocks: p.blocks,
    locale: p.locale,
    funnelConfig: p.funnelConfig,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function serializeSettings(s: SiteSettings) {
  return {
    id: s.id,
    heroTitle: s.heroTitle,
    heroSubtitle: s.heroSubtitle,
    heroCtaText: s.heroCtaText,
    heroBannerUrl: s.heroBannerUrl,
    whatsappNumber: s.whatsappNumber,
    phoneNumber: s.phoneNumber,
    deliveryChargeDefault: decimalToNumber(s.deliveryChargeDefault),
    deliveryZonesEnabled: s.deliveryZonesEnabled,
    deliveryChargeInside: decimalToNumber(s.deliveryChargeInside),
    deliveryChargeOutside: decimalToNumber(s.deliveryChargeOutside),
    deliveryZoneInsideLabel: s.deliveryZoneInsideLabel,
    deliveryZoneOutsideLabel: s.deliveryZoneOutsideLabel,
    trustBadge1: s.trustBadge1,
    trustBadge2: s.trustBadge2,
    trustBadge3: s.trustBadge3,
    footerNote: s.footerNote,
    footerCompanyName: s.footerCompanyName,
    footerAddress: s.footerAddress,
    footerContactHeading: s.footerContactHeading,
    footerStoreLabel: s.footerStoreLabel,
    footerStoreUrl: s.footerStoreUrl,
    footerStoreLinkText: s.footerStoreLinkText,
    footerCopyrightLine: s.footerCopyrightLine,
    showcaseTenantSlug: s.showcaseTenantSlug,
    showcaseLandingSlug: s.showcaseLandingSlug,
    showcaseMarketing: s.showcaseMarketing,
    showcaseGallery: s.showcaseGallery,
    templatePricing: (s as { templatePricing?: unknown }).templatePricing ?? {},
    templateProductPlanOverrides:
      (s as { templateProductPlanOverrides?: unknown }).templateProductPlanOverrides ?? {},
    updatedAt: s.updatedAt.toISOString(),
  };
}
