import { prisma } from "@/lib/prisma";

export function tenantIsPubliclyAvailable(tenant: {
  isActive: boolean;
  deletedAt: Date | null;
}): boolean {
  return tenant.isActive && tenant.deletedAt == null;
}

export async function softRemoveTenant(tenantId: string) {
  return prisma.tenant.update({
    where: { id: tenantId },
    data: {
      isActive: false,
      deletedAt: new Date(),
    },
  });
}

export async function restoreSoftRemovedTenant(tenantId: string) {
  return prisma.tenant.update({
    where: { id: tenantId },
    data: {
      isActive: true,
      deletedAt: null,
    },
  });
}

/** Permanently deletes a tenant and all tenant-owned data. Super-admin only. */
export async function hardRemoveTenant(tenantId: string) {
  await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true },
    });
    if (!tenant) {
      throw new Error("NOT_FOUND");
    }

    const landingPages = await tx.landingPage.findMany({
      where: { tenantId },
      select: { id: true },
    });
    const landingPageIds = landingPages.map((lp) => lp.id);

    if (landingPageIds.length > 0) {
      await tx.landingPageViewEvent.deleteMany({
        where: { landingPageId: { in: landingPageIds } },
      });
      await tx.lead.deleteMany({
        where: {
          OR: [{ tenantId }, { landingPageId: { in: landingPageIds } }],
        },
      });
      await tx.order.deleteMany({
        where: {
          OR: [{ tenantId }, { landingPageId: { in: landingPageIds } }],
        },
      });
      await tx.landingPage.deleteMany({ where: { tenantId } });
    } else {
      await tx.lead.deleteMany({ where: { tenantId } });
      await tx.order.deleteMany({ where: { tenantId } });
    }

    await tx.productUpsell.deleteMany({ where: { tenantId } });
    await tx.tenantImage.deleteMany({ where: { tenantId } });
    await tx.product.deleteMany({ where: { tenantId } });
    await tx.adminUser.deleteMany({ where: { tenantId } });
    await tx.tenant.delete({ where: { id: tenantId } });
  });
}
