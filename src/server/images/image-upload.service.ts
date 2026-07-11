import { prisma } from "@/lib/prisma";
import { assertCloudinaryConfigured } from "@/lib/cloudinary/config";
import { getImageStorageProvider } from "@/lib/storage";
import type { MediaKind, UploadContext } from "@/lib/storage/types";
import { buildStorageFolderPath } from "@/server/images/build-storage-folder";
import { ImageHttpError } from "@/server/images/image-http-error";
import {
  validateImageFile,
  validateImageMagicBytes,
  validateVideoFile,
  validateVideoMagicBytes,
} from "@/server/images/image-validation";

export type UploadAuthContext = {
  userId: string;
  tenantId: string | null;
  role: string;
};

export type UploadFormFields = {
  context: UploadContext;
  landingPageId?: string | null;
  productId?: string | null;
  /** super_admin only: active admin tenant when no product/page id exists yet */
  scopedTenantId?: string | null;
  /** Media kind being uploaded. Defaults to `image`. */
  kind?: MediaKind;
};

export type UploadSuccessPayload = {
  url: string;
  secureUrlRaw: string;
  publicId: string;
  imageId: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

async function resolveUploadScope(
  auth: UploadAuthContext,
  form: UploadFormFields,
): Promise<{
  tenantId: string | null;
  landingPageId: string | null;
  productId: string | null;
}> {
  const { context, landingPageId, productId, scopedTenantId } = form;

  if (context === "site") {
    if (auth.role !== "super_admin") {
      throw new ImageHttpError("Only platform admins can upload site assets", 403);
    }
    return { tenantId: null, landingPageId: null, productId: null };
  }

  if (auth.role === "tenant_admin" || auth.role === "tenant_super_admin") {
    if (!auth.tenantId) {
      throw new ImageHttpError("Tenant context required for this upload", 403);
    }
    if (landingPageId) {
      const page = await prisma.landingPage.findFirst({
        where: { id: landingPageId, tenantId: auth.tenantId },
        select: { id: true },
      });
      if (!page) {
        throw new ImageHttpError("Landing page not found or access denied", 403);
      }
      return { tenantId: auth.tenantId, landingPageId, productId: null };
    }
    if (productId) {
      const product = await prisma.product.findFirst({
        where: { id: productId, tenantId: auth.tenantId },
        select: { id: true },
      });
      if (!product) {
        throw new ImageHttpError("Product not found or access denied", 403);
      }
      return { tenantId: auth.tenantId, landingPageId: null, productId };
    }
    return { tenantId: auth.tenantId, landingPageId: null, productId: null };
  }

  if (auth.role === "super_admin") {
    if (landingPageId) {
      const page = await prisma.landingPage.findUnique({
        where: { id: landingPageId },
        select: { tenantId: true },
      });
      if (!page) {
        throw new ImageHttpError("Landing page not found", 404);
      }
      if (!page.tenantId) {
        throw new ImageHttpError("Landing page has no tenant; cannot store asset", 400);
      }
      return {
        tenantId: page.tenantId,
        landingPageId,
        productId: null,
      };
    }
    if (productId) {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { tenantId: true },
      });
      if (!product) {
        throw new ImageHttpError("Product not found", 404);
      }
      if (!product.tenantId) {
        throw new ImageHttpError("Product has no tenant; cannot store asset", 400);
      }
      return {
        tenantId: product.tenantId,
        landingPageId: null,
        productId,
      };
    }
    const scoped =
      scopedTenantId != null && String(scopedTenantId).trim() !== ""
        ? String(scopedTenantId)
        : null;
    if (scoped) {
      const tenant = await prisma.tenant.findUnique({
        where: { id: scoped },
        select: { id: true },
      });
      if (!tenant) {
        throw new ImageHttpError("Tenant not found", 404);
      }
      return { tenantId: scoped, landingPageId: null, productId: null };
    }
    throw new ImageHttpError(
      "Specify landingPageId, productId, or scopedTenantId (super admin) for tenant-scoped uploads",
      403,
    );
  }

  throw new ImageHttpError("Upload not allowed", 403);
}

export async function uploadTenantImage(input: {
  buffer: Buffer;
  file: Pick<File, "type" | "name" | "size">;
  auth: UploadAuthContext;
  form: UploadFormFields;
}): Promise<UploadSuccessPayload> {
  const kind: MediaKind = input.form.kind === "video" ? "video" : "image";

  const fileCheck =
    kind === "video" ? validateVideoFile(input.file) : validateImageFile(input.file);
  if (!fileCheck.ok) {
    throw new ImageHttpError(fileCheck.message, 400, fileCheck.code);
  }

  const magic =
    kind === "video"
      ? validateVideoMagicBytes(input.buffer)
      : validateImageMagicBytes(input.buffer);
  if (!magic.ok) {
    throw new ImageHttpError(magic.message, 400, magic.code);
  }
  if (kind === "image" && magic.mime !== fileCheck.mime) {
    throw new ImageHttpError(
      "File type does not match contents. Use a real JPEG, PNG, or WebP file.",
      400,
      "INVALID_TYPE",
    );
  }

  assertCloudinaryConfigured();

  const scope = await resolveUploadScope(input.auth, input.form);

  const folder = buildStorageFolderPath({
    context: input.form.context,
    tenantId: scope.tenantId,
    landingPageId: scope.landingPageId,
    productId: scope.productId,
  });

  const storage = getImageStorageProvider();
  let uploaded;
  try {
    uploaded = await storage.upload(input.buffer, {
      folder,
      mimeType: fileCheck.mime,
      originalFilename: input.file.name || (kind === "video" ? "video" : "image"),
      kind,
    });
  } catch (e) {
    console.error("[uploadTenantImage] storage upload failed", e);
    throw new ImageHttpError(
      kind === "video" ? "Video storage upload failed" : "Image storage upload failed",
      502,
    );
  }

  const row = await prisma.tenantImage.create({
    data: {
      tenantId: scope.tenantId,
      landingPageId: scope.landingPageId,
      productId: scope.productId,
      publicId: uploaded.publicId,
      secureUrl: uploaded.secureUrl,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      format: uploaded.format,
    },
  });

  // Image delivery transforms (f_auto/q_auto) don't apply to raw video files;
  // serve the original secure URL for video assets.
  const url =
    kind === "video"
      ? uploaded.secureUrl
      : storage.toDeliveryUrl({
          publicId: uploaded.publicId,
          secureUrl: uploaded.secureUrl,
        });

  return {
    url,
    secureUrlRaw: uploaded.secureUrl,
    publicId: uploaded.publicId,
    imageId: row.id,
    width: uploaded.width,
    height: uploaded.height,
    bytes: uploaded.bytes,
    format: uploaded.format,
  };
}
