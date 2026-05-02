/**
 * Client-safe: append Cloudinary delivery transforms to a full secure URL.
 */
export function appendAutoTransformsToCloudinaryUrl(secureUrl: string): string {
  if (!secureUrl.includes("res.cloudinary.com")) return secureUrl;
  if (/\/f_auto[,/]|,q_auto[,/]|\/q_auto[,/]/.test(secureUrl)) return secureUrl;
  return secureUrl.replace("/upload/", "/upload/f_auto,q_auto/");
}
