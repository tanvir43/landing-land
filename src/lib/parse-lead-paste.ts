/**
 * Best-effort extraction from pasted chat / messenger text (BN + EN).
 * Not a validator — callers should let users edit before submit.
 */

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

/** নাম:, Name:, আমার নাম … */
const NAME_LABEL_RE =
  /(?:^|[\n\r])\s*(?:নাম|name)\s*[:：\-\–]\s*(.+?)(?=[\n\r]|$)/i;
const NAME_AMAR_RE = /(?:^|[\n\r])\s*আমার\s+নাম\s+(.+?)(?=[\n\r]|$)/i;

function firstEmail(text: string): string | null {
  const m = text.match(EMAIL_RE);
  return m ? m[0].trim() : null;
}

/** +8801XXXXXXXXX or local 01… → E.164-style +880… */
export function normalizeBdLikePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (d.length === 11 && /^01[3-9]\d{8}$/.test(d)) {
    return `+880${d.slice(1)}`;
  }
  if (d.length === 13 && /^8801[3-9]\d{8}$/.test(d)) {
    return `+${d}`;
  }
  if (d.length === 10 && /^1[3-9]\d{8}$/.test(d)) {
    return `+880${d}`;
  }
  return null;
}

function collectPhoneCandidates(text: string): string[] {
  const found: string[] = [];
  const normalizedText = text.replace(/\u00a0/g, " ");

  const linePhone =
    /(?:^|[\n\r])\s*(?:মোবাইল|মোব|ফোন|phone|mobile|tel|whatsapp)\s*[:：\-\–]?\s*([\d+\s().-]{10,22})/gi;
  let m: RegExpExecArray | null;
  const re = new RegExp(linePhone.source, linePhone.flags);
  while ((m = re.exec(normalizedText)) !== null) {
    const n = normalizeBdLikePhone(m[1]);
    if (n) found.push(n);
  }

  const patterns = [
    /\+880[\s-]?1[3-9]\d[\s-]?\d{8}/g,
    /880[\s-]?1[3-9]\d[\s-]?\d{8}/g,
    /(?<!\d)01[3-9]\d[\s-]?\d{8}(?!\d)/g,
  ];
  for (const p of patterns) {
    const ms = normalizedText.match(p);
    if (!ms) continue;
    for (const x of ms) {
      const n = normalizeBdLikePhone(x);
      if (n) found.push(n);
    }
  }

  return found;
}

function bestPhone(text: string): string | null {
  const candidates = collectPhoneCandidates(text);
  if (candidates.length === 0) return null;
  const score = (p: string) => (p.startsWith("+880") ? p.length : 0);
  candidates.sort((a, b) => score(b) - score(a));
  return candidates[0] ?? null;
}

function labeledName(text: string): string | null {
  let m = text.match(NAME_LABEL_RE);
  if (m?.[1]) {
    const s = m[1].trim();
    if (s.length >= 2 && s.length <= 120) return s;
  }
  m = text.match(NAME_AMAR_RE);
  if (m?.[1]) {
    const s = m[1].trim();
    if (s.length >= 2 && s.length <= 80) return s;
  }
  return null;
}

function heuristicFirstLineName(text: string): string | null {
  const lines = text
    .split(/[\n\r]+/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines) {
    if (line.length < 2 || line.length > 80) continue;
    if (EMAIL_RE.test(line)) continue;
    if (/\d{7,}/.test(line.replace(/\s/g, ""))) continue;
    if (/^[+\d().\s-]{10,}$/.test(line)) continue;
    if (/^(হ্যালো|হ্যালো।|hello|hi|hey|আসসালাম|salam|সালাম)/i.test(line)) continue;
    return line;
  }
  return null;
}

export type ParsedLeadPaste = {
  name: string | null;
  phone: string | null;
  email: string | null;
};

export function parseLeadPaste(raw: string): ParsedLeadPaste {
  const text = raw.trim();
  if (!text) {
    return { name: null, phone: null, email: null };
  }
  const email = firstEmail(text);
  const phone = bestPhone(text);
  const name = labeledName(text) ?? heuristicFirstLineName(text);
  return { name, phone, email };
}
