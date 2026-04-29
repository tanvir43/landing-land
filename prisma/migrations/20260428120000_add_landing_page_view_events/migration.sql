-- CreateTable
CREATE TABLE "LandingPageViewEvent" (
    "id" TEXT NOT NULL,
    "landingPageId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LandingPageViewEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LandingPageViewEvent_landingPageId_createdAt_idx" ON "LandingPageViewEvent"("landingPageId", "createdAt");

-- AddForeignKey
ALTER TABLE "LandingPageViewEvent" ADD CONSTRAINT "LandingPageViewEvent_landingPageId_fkey" FOREIGN KEY ("landingPageId") REFERENCES "LandingPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
