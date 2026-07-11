import type { UploadContext } from "@/lib/storage/types";

/** Allowed image MIME types (server-side). GIF intentionally excluded. */
export const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Allowed video MIME types (server-side). */
export const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export type ValidationFailureCode = "INVALID_TYPE" | "FILE_TOO_LARGE" | "INVALID_MAGIC_BYTES";

export type ImageValidationResult =
  | { ok: true; mime: string }
  | { ok: false; code: ValidationFailureCode; message: string };

const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;
const DEFAULT_MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export function getMaxUploadBytes(): number {
  const raw = process.env.IMAGE_UPLOAD_MAX_BYTES;
  if (!raw) return DEFAULT_MAX_BYTES;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX_BYTES;
}

export function getMaxVideoUploadBytes(): number {
  const raw = process.env.VIDEO_UPLOAD_MAX_BYTES;
  if (!raw) return DEFAULT_MAX_VIDEO_BYTES;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX_VIDEO_BYTES;
}

/** Infer MIME when browser sends empty type (matches legacy upload route behaviour). */
export function resolvedMime(file: Pick<File, "type" | "name">): string {
  const t = (file.type || "").trim().toLowerCase();
  if (ALLOWED_IMAGE_MIMES.has(t)) return t;
  const n = file.name.toLowerCase();
  if (n.endsWith(".png")) return "image/png";
  if (n.endsWith(".webp")) return "image/webp";
  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
  return t;
}

export function validateImageFile(file: Pick<File, "type" | "name" | "size">): ImageValidationResult {
  const mime = resolvedMime(file);
  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    return {
      ok: false,
      code: "INVALID_TYPE",
      message:
        mime || file.type
          ? `Invalid file type (${mime || file.type}). Use JPEG, PNG, or WebP.`
          : "Invalid file type (empty). Rename .jpg/.png or convert HEIC to JPEG.",
    };
  }
  const max = getMaxUploadBytes();
  if (file.size > max) {
    const mb = (max / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      message: `File too large (max ${mb}MB)`,
    };
  }
  return { ok: true, mime };
}

/** Infer a video MIME when the browser sends an empty type, based on extension. */
export function resolvedVideoMime(file: Pick<File, "type" | "name">): string {
  const t = (file.type || "").trim().toLowerCase();
  if (ALLOWED_VIDEO_MIMES.has(t)) return t;
  const n = file.name.toLowerCase();
  if (n.endsWith(".mp4") || n.endsWith(".m4v")) return "video/mp4";
  if (n.endsWith(".webm")) return "video/webm";
  if (n.endsWith(".mov")) return "video/quicktime";
  return t;
}

export function validateVideoFile(file: Pick<File, "type" | "name" | "size">): ImageValidationResult {
  const mime = resolvedVideoMime(file);
  if (!ALLOWED_VIDEO_MIMES.has(mime)) {
    return {
      ok: false,
      code: "INVALID_TYPE",
      message:
        mime || file.type
          ? `Invalid video type (${mime || file.type}). Use MP4, WebM, or MOV.`
          : "Invalid video type (empty). Use an MP4, WebM, or MOV file.",
    };
  }
  const max = getMaxVideoUploadBytes();
  if (file.size > max) {
    const mb = (max / (1024 * 1024)).toFixed(0);
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      message: `Video too large (max ${mb}MB)`,
    };
  }
  return { ok: true, mime };
}

/**
 * Lightweight magic-byte sniff for the supported video containers. MP4/MOV
 * carry an `ftyp` box at offset 4; WebM/Matroska start with the EBML header
 * `1A 45 DF A3`.
 */
export function validateVideoMagicBytes(buffer: Buffer): ImageValidationResult {
  if (buffer.length < 12) {
    return {
      ok: false,
      code: "INVALID_MAGIC_BYTES",
      message: "File too small to be a valid video",
    };
  }
  // WebM / Matroska EBML header.
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return { ok: true, mime: "video/webm" };
  }
  // ISO Base Media (MP4 / MOV): 'ftyp' box type at bytes 4..7.
  if (
    buffer[4] === 0x66 &&
    buffer[5] === 0x74 &&
    buffer[6] === 0x79 &&
    buffer[7] === 0x70
  ) {
    // Distinguish QuickTime brand from generic MP4 for a friendlier stored mime.
    const brand = buffer.toString("ascii", 8, 12);
    return { ok: true, mime: brand === "qt  " ? "video/quicktime" : "video/mp4" };
  }
  return {
    ok: false,
    code: "INVALID_MAGIC_BYTES",
    message: "File content is not a valid MP4, WebM, or MOV video",
  };
}

/** True when a stored asset format string denotes a video container. */
export function isVideoFormat(format: string | null | undefined): boolean {
  if (!format) return false;
  return ["mp4", "m4v", "webm", "mov", "qt", "ogv", "avi", "mkv"].includes(
    format.trim().toLowerCase(),
  );
}

/** Lightweight magic-byte check for jpeg / png / webp. */
export function validateImageMagicBytes(buffer: Buffer): ImageValidationResult {
  if (buffer.length < 12) {
    return {
      ok: false,
      code: "INVALID_MAGIC_BYTES",
      message: "File too small to be a valid image",
    };
  }
  const b0 = buffer[0];
  const b1 = buffer[1];
  const b2 = buffer[2];
  // JPEG
  if (b0 === 0xff && b1 === 0xd8 && b2 === 0xff) {
    return { ok: true, mime: "image/jpeg" };
  }
  // PNG
  if (
    b0 === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ok: true, mime: "image/png" };
  }
  // WebP: RIFF .... WEBP
  if (
    b0 === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ok: true, mime: "image/webp" };
  }
  return {
    ok: false,
    code: "INVALID_MAGIC_BYTES",
    message: "File content is not a valid JPEG, PNG, or WebP image",
  };
}

export function parseUploadContext(raw: string | null | undefined): UploadContext {
  if (raw === "page" || raw === "product" || raw === "funnel" || raw === "site") {
    return raw;
  }
  return "page";
}
