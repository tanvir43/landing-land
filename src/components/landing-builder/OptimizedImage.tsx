"use client";

import Image, { type ImageProps } from "next/image";

import { appendAutoTransformsToCloudinaryUrl } from "@/lib/cloudinary/append-transforms";

type Props = Omit<ImageProps, "src"> & {
  src: string;
};

/**
 * Applies Cloudinary `f_auto,q_auto` delivery transforms when `src` is a Cloudinary URL.
 * Local `/…` paths pass through unchanged.
 */
export function OptimizedImage({ src, alt, ...rest }: Props) {
  const optimized =
    typeof src === "string" && src.includes("res.cloudinary.com")
      ? appendAutoTransformsToCloudinaryUrl(src)
      : src;
  const localOrData =
    typeof optimized === "string" &&
    (optimized.startsWith("/") || optimized.startsWith("data:"));
  const externalNonCloudinary =
    typeof optimized === "string" &&
    optimized.startsWith("http") &&
    !optimized.includes("res.cloudinary.com");
  const unoptimized =
    localOrData || externalNonCloudinary ? true : (rest.unoptimized ?? false);
  return <Image {...rest} src={optimized} alt={alt} unoptimized={unoptimized} />;
}
