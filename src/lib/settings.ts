import { prisma } from "@/lib/prisma";

export async function getOrCreateSiteSettings() {
  const existing = await prisma.siteSettings.findUnique({
    where: { id: "site" },
  });
  if (existing) return existing;
  return prisma.siteSettings.create({
    data: { id: "site" },
  });
}
