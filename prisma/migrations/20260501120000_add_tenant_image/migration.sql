-- CreateTable
CREATE TABLE "TenantImage" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "landingPageId" TEXT,
    "productId" TEXT,
    "publicId" TEXT NOT NULL,
    "secureUrl" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER,
    "format" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TenantImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TenantImage_publicId_key" ON "TenantImage"("publicId");

-- CreateIndex
CREATE INDEX "TenantImage_tenantId_createdAt_idx" ON "TenantImage"("tenantId", "createdAt");

-- AddForeignKey
ALTER TABLE "TenantImage" ADD CONSTRAINT "TenantImage_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenantImage" ADD CONSTRAINT "TenantImage_landingPageId_fkey" FOREIGN KEY ("landingPageId") REFERENCES "LandingPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenantImage" ADD CONSTRAINT "TenantImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
