/** Successful POST /api/upload JSON body */
export type TenantUploadApiSuccess = {
  url: string;
  secureUrlRaw: string;
  publicId: string;
  imageId: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

export type TenantUploadApiError = {
  error: string;
  code?: string;
};
