import { tenantMayDelete } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { assertCloudinaryConfigured } from "@/lib/cloudinary/config";
import { getImageStorageProvider } from "@/lib/storage";
import { ImageHttpError } from "@/server/images/image-http-error";
import { isVideoFormat } from "@/server/images/image-validation";

export type DeleteAuthContext = {
  tenantId: string | null;
  role: string;
};

export async function deleteTenantImageById(
  imageId: string,
  auth: DeleteAuthContext,
): Promise<void> {
  const row = await prisma.tenantImage.findUnique({
    where: { id: imageId },
  });
  if (!row) {
    throw new ImageHttpError("Image not found", 404);
  }

  if (auth.role === "super_admin") {
    // Platform admins may delete any stored asset (including orphaned platform rows).
  } else if (tenantMayDelete(auth.role)) {
    if (!auth.tenantId || row.tenantId !== auth.tenantId) {
      throw new ImageHttpError("Access denied", 403);
    }
  } else {
    throw new ImageHttpError("Access denied", 403);
  }

  assertCloudinaryConfigured();
  const storage = getImageStorageProvider();

  try {
    await storage.delete(row.publicId, {
      resourceType: isVideoFormat(row.format) ? "video" : "image",
    });
  } catch (e) {
    console.error("[deleteTenantImageById] Cloudinary delete failed", e);
    throw new ImageHttpError("Failed to delete image from storage", 502);
  }

  await prisma.tenantImage.delete({
    where: { id: imageId },
  });
}
