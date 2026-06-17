import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeUpsellOfferUnitPrice,
  isUpsellOfferEligible,
  resolveUpsellOffer,
  resolveUpsellOfferPricing,
  upsellCatalogUnitPrice,
} from "./upsell-pricing.server";

describe("upsellCatalogUnitPrice", () => {
  it("uses discountPrice when set and positive", () => {
    assert.equal(upsellCatalogUnitPrice({ price: 500, discountPrice: 400 }), 400);
  });

  it("falls back to list price when discountPrice is null or zero", () => {
    assert.equal(upsellCatalogUnitPrice({ price: 500, discountPrice: null }), 500);
    assert.equal(upsellCatalogUnitPrice({ price: 500, discountPrice: 0 }), 500);
  });
});

describe("computeUpsellOfferUnitPrice", () => {
  const catalog = 1000;

  it("none — returns catalog price unchanged", () => {
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "none", discountValue: 200 }),
      1000,
    );
  });

  it("fixed — subtracts BDT amount, floors at zero", () => {
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "fixed", discountValue: 150 }),
      850,
    );
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "fixed", discountValue: 1200 }),
      0,
    );
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "fixed", discountValue: null }),
      1000,
    );
  });

  it("percent — applies percentage off catalog price", () => {
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "percent", discountValue: 30 }),
      700,
    );
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "percent", discountValue: 100 }),
      0,
    );
    assert.equal(
      computeUpsellOfferUnitPrice(catalog, { discountType: "percent", discountValue: null }),
      1000,
    );
  });
});

describe("resolveUpsellOfferPricing", () => {
  it("combines catalog price with rule discount and savings metadata", () => {
    const result = resolveUpsellOfferPricing(
      { price: 800, discountPrice: null },
      { discountType: "percent", discountValue: 25 },
    );
    assert.deepEqual(result, {
      originalPrice: 800,
      offerPrice: 600,
      savingsAmount: 200,
      savingsPercent: 25,
    });
  });
});

describe("isUpsellOfferEligible", () => {
  it("requires active rule, active product, and stock > 0", () => {
    assert.equal(
      isUpsellOfferEligible({ isActive: true }, { isActive: true, stock: 5 }),
      true,
    );
    assert.equal(
      isUpsellOfferEligible({ isActive: false }, { isActive: true, stock: 5 }),
      false,
    );
    assert.equal(
      isUpsellOfferEligible({ isActive: true }, { isActive: false, stock: 5 }),
      false,
    );
    assert.equal(
      isUpsellOfferEligible({ isActive: true }, { isActive: true, stock: 0 }),
      false,
    );
  });
});

describe("resolveUpsellOffer", () => {
  const product = {
    price: 500,
    discountPrice: null,
    isActive: true,
    stock: 10,
  };

  it("returns null for ineligible offers", () => {
    assert.equal(
      resolveUpsellOffer({ discountType: "none", discountValue: null, isActive: false }, product),
      null,
    );
    assert.equal(
      resolveUpsellOffer(
        { discountType: "fixed", discountValue: 50, isActive: true },
        { ...product, stock: 0 },
      ),
      null,
    );
  });

  it("resolves pricing from Prisma-shaped rows", () => {
    const result = resolveUpsellOffer(
      { discountType: "fixed", discountValue: 100, isActive: true },
      { price: 500, discountPrice: 450, isActive: true, stock: 3 },
    );
    assert.deepEqual(result, {
      originalPrice: 450,
      offerPrice: 350,
      savingsAmount: 100,
      savingsPercent: 22,
    });
  });
});
