/** One billing period for a purchased theme. */
export const TEMPLATE_SUBSCRIPTION_MONTHS = 1;

export function templateExpiresAt(purchasedAt: Date): Date {
  const expires = new Date(purchasedAt);
  expires.setMonth(expires.getMonth() + TEMPLATE_SUBSCRIPTION_MONTHS);
  return expires;
}

export function isTemplateEntitlementExpired(
  purchasedAt: Date,
  now: Date = new Date(),
): boolean {
  return now.getTime() >= templateExpiresAt(purchasedAt).getTime();
}
