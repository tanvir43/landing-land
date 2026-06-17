/** Shared checkout form helpers (inline + educational checkout band). */

export function checkoutPhoneDigitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

/** Validates BD mobile after stripping non-digits (`01[3-9]xxxxxxxx` or `8801…`). */
export function isValidBdMobilePhone(raw: string): boolean {
  const d = raw.replace(/\D/g, "");
  if (d.length === 11) return /^01[3-9]\d{8}$/.test(d);
  if (d.length === 13) return /^8801[3-9]\d{8}$/.test(d);
  if (d.length === 10) return /^1[3-9]\d{8}$/.test(d);
  return false;
}

export const checkoutFieldInputClassName =
  "w-full rounded-lg border border-[var(--lp-border)] bg-[var(--lp-surface-alt)] px-3 py-2 text-[var(--lp-text)] placeholder:text-[var(--lp-muted)]";
