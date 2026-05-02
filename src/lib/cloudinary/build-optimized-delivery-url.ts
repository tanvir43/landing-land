import { v2 as cloudinary } from "cloudinary";

import { configureCloudinary } from "@/lib/cloudinary/config";
import { appendAutoTransformsToCloudinaryUrl } from "@/lib/cloudinary/append-transforms";

/**
 * Server-only: build delivery URL with `f_auto` and `q_auto`.
 * Use `publicId` when available (e.g. from DB after upload).
 */
export function buildOptimizedDeliveryUrl(input: {
  publicId?: string | null;
  secureUrl?: string | null;
}): string {
  if (input.publicId?.trim()) {
    configureCloudinary();
    return cloudinary.url(input.publicId.trim(), {
      secure: true,
      transformation: [{ fetch_format: "auto", quality: "auto" }],
    });
  }
  const url = input.secureUrl?.trim();
  if (!url) return "";
  return appendAutoTransformsToCloudinaryUrl(url);
}
