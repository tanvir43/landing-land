/** Leading emoji / pictographs in pack titles (🔥, ⭐, 📹, …). */
const LEADING_EMOJI_RE = /^\p{Extended_Pictographic}+\s*/u;

/** Remove leading promotional emoji so SSR and client agree on cleaned titles/alt text. */
export function stripLeadingEmoji(text: string): string {
  return text.replace(LEADING_EMOJI_RE, "");
}

export function startsWithLeadingEmoji(text: string): boolean {
  return /^\p{Extended_Pictographic}/u.test(text.trim());
}
