"use client";

import type { LandingBlock } from "@/lib/landing-blocks";
import { EditableText } from "./EditableText";

/** Caption under a section image on split `image-text` blocks. */
export function EditableImageCaption({
  block,
  placeholder,
  className = "mt-3 max-w-xs font-display text-[11px] leading-relaxed text-[var(--lp-muted)]",
}: {
  block: Extract<LandingBlock, { type: "image-text"; body: string }>;
  placeholder: string;
  className?: string;
}) {
  return (
    <EditableText
      as="p"
      blockId={block.id}
      path="imageCaption"
      value={block.imageCaption}
      hideWhenEmpty
      multiline
      placeholder={placeholder}
      ariaLabel="Image caption"
      className={className}
    />
  );
}
