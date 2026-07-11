import { v2 as cloudinary } from "cloudinary";
import { Readable } from "stream";

import { configureCloudinary } from "@/lib/cloudinary/config";
import { buildOptimizedDeliveryUrl } from "@/lib/cloudinary/build-optimized-delivery-url";
import type { ImageStorageProvider, UploadMeta, UploadResult } from "@/lib/storage/types";

function validateUploadResult(r: Record<string, unknown>): UploadResult {
  const publicId = r.public_id;
  const secureUrl = r.secure_url;
  const bytes = r.bytes;
  const width = r.width;
  const height = r.height;
  const format = r.format;
  if (typeof publicId !== "string" || !publicId) {
    throw new Error("Cloudinary upload response missing public_id");
  }
  if (typeof secureUrl !== "string" || !secureUrl) {
    throw new Error("Cloudinary upload response missing secure_url");
  }
  if (typeof bytes !== "number") {
    throw new Error("Cloudinary upload response missing bytes");
  }
  if (typeof width !== "number" || typeof height !== "number") {
    throw new Error("Cloudinary upload response missing dimensions");
  }
  if (typeof format !== "string" || !format) {
    throw new Error("Cloudinary upload response missing format");
  }
  return {
    publicId,
    secureUrl,
    width,
    height,
    bytes,
    format,
  };
}

function uploadBuffer(buffer: Buffer, options: Record<string, unknown>): Promise<UploadResult> {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) {
        reject(err);
        return;
      }
      if (!result || typeof result !== "object") {
        reject(new Error("Cloudinary upload returned no result"));
        return;
      }
      try {
        resolve(validateUploadResult(result as Record<string, unknown>));
      } catch (e) {
        reject(e);
      }
    });
    Readable.from(buffer).pipe(stream);
  });
}

export function createCloudinaryProvider(): ImageStorageProvider {
  return {
    async upload(buffer: Buffer, meta: UploadMeta): Promise<UploadResult> {
      const base =
        `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`.replace(/[^a-zA-Z0-9_-]/g, "");
      const safeBase = base.slice(0, 120);
      const result = await uploadBuffer(buffer, {
        folder: meta.folder,
        public_id: safeBase,
        resource_type: meta.kind === "video" ? "video" : "image",
        overwrite: false,
        use_filename: false,
        unique_filename: false,
      });
      return result;
    },

    async delete(publicId: string, opts?: { resourceType?: "image" | "video" }): Promise<void> {
      configureCloudinary();
      const res = await cloudinary.uploader.destroy(publicId, {
        resource_type: opts?.resourceType === "video" ? "video" : "image",
      });
      const r = res as { result?: string };
      if (r.result !== "ok" && r.result !== "not found") {
        throw new Error(`Cloudinary destroy failed: ${r.result ?? "unknown"}`);
      }
    },

    toDeliveryUrl(stored: { publicId: string; secureUrl: string }): string {
      return buildOptimizedDeliveryUrl({ publicId: stored.publicId, secureUrl: stored.secureUrl });
    },
  };
}
