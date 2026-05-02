export type UploadContext = "page" | "product" | "funnel" | "site";

export type UploadMeta = {
  folder: string;
  mimeType: string;
  originalFilename: string;
};

export type UploadResult = {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

export interface ImageStorageProvider {
  upload(buffer: Buffer, meta: UploadMeta): Promise<UploadResult>;
  delete(publicId: string): Promise<void>;
  /** CDN URL with delivery optimizations (e.g. f_auto, q_auto). */
  toDeliveryUrl(stored: { publicId: string; secureUrl: string }): string;
}
