-- AlterTable
ALTER TABLE "SiteSettings"
  ADD COLUMN "deliveryZonesEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "deliveryChargeInside" DECIMAL(12,2) NOT NULL DEFAULT 60,
  ADD COLUMN "deliveryChargeOutside" DECIMAL(12,2) NOT NULL DEFAULT 120,
  ADD COLUMN "deliveryZoneInsideLabel" TEXT NOT NULL DEFAULT 'ঢাকার ভিতরে',
  ADD COLUMN "deliveryZoneOutsideLabel" TEXT NOT NULL DEFAULT 'ঢাকার বাহিরে';
