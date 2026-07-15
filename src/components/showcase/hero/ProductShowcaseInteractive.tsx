import type { ProductShowcaseInteractiveProps } from "@/components/showcase/hero/types";

/**
 * Future:
 * Replace carousel with autoplay product demonstration /
 * inline-edit landing customization demo.
 * Keep this surface inside ProductShowcase so Hero layout stays stable.
 */
export function ProductShowcaseInteractive({ children }: ProductShowcaseInteractiveProps) {
  return children ? <>{children}</> : null;
}
