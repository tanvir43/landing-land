-- CreateEnum
CREATE TYPE "ProductUpsellDiscountType" AS ENUM ('none', 'fixed', 'percent');

-- CreateEnum
CREATE TYPE "ProductUpsellDisplayType" AS ENUM ('list', 'card', 'carousel');

-- CreateTable
CREATE TABLE "ProductUpsell" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "mainProductId" TEXT NOT NULL,
    "upsellProductId" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "benefitBn" TEXT NOT NULL,
    "benefitEn" TEXT,
    "discountType" "ProductUpsellDiscountType" NOT NULL DEFAULT 'none',
    "discountValue" DECIMAL(12,2),
    "displayType" "ProductUpsellDisplayType" NOT NULL DEFAULT 'carousel',
    "defaultSelected" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductUpsell_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProductUpsell_tenantId_idx" ON "ProductUpsell"("tenantId");

-- CreateIndex
CREATE INDEX "ProductUpsell_mainProductId_priority_idx" ON "ProductUpsell"("mainProductId", "priority");

-- CreateIndex
CREATE UNIQUE INDEX "ProductUpsell_mainProductId_upsellProductId_key" ON "ProductUpsell"("mainProductId", "upsellProductId");

-- AddForeignKey
ALTER TABLE "ProductUpsell" ADD CONSTRAINT "ProductUpsell_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductUpsell" ADD CONSTRAINT "ProductUpsell_mainProductId_fkey" FOREIGN KEY ("mainProductId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductUpsell" ADD CONSTRAINT "ProductUpsell_upsellProductId_fkey" FOREIGN KEY ("upsellProductId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
