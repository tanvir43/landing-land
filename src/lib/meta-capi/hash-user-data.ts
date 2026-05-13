import { createHash } from "node:crypto";

function sha256Hex(s: string): string {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

/** Meta Advanced Matching: lowercase, trim, then SHA-256 hex. */
export function hashEmailForMeta(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const n = raw.normalize("NFKC").trim().toLowerCase();
  if (!n) return undefined;
  return sha256Hex(n);
}

/** Meta: digits only (include country code), then SHA-256 hex. */
export function hashPhoneForMeta(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 6) return undefined;
  return sha256Hex(digits);
}
