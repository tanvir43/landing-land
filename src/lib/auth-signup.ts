export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function generateActivationCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export const ACTIVATION_CODE_TTL_MS = 15 * 60 * 1000;
