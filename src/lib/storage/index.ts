import { createCloudinaryProvider } from "@/lib/storage/cloudinary-provider";
import type { ImageStorageProvider } from "@/lib/storage/types";

export type StorageDriver = "cloudinary";

export function getImageStorageProvider(): ImageStorageProvider {
  const driver = (process.env.STORAGE_DRIVER ?? "cloudinary") as StorageDriver;
  switch (driver) {
    case "cloudinary":
      return createCloudinaryProvider();
    default:
      throw new Error(`Unsupported STORAGE_DRIVER: ${driver}`);
  }
}

export type { ImageStorageProvider, UploadContext, UploadMeta, UploadResult } from "@/lib/storage/types";
