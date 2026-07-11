"use client";

import { useCallback, useEffect, useRef } from "react";

import { useEditController } from "./EditController";

type Props = {
  as?: "span" | "p" | "h2" | "h3";
  path: string;
  value?: string | null;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  multiline?: boolean;
};

/**
 * Inline product field editor for the template preview. Updates `product`
 * via the edit controller so checkout / sticky bars re-render live.
 */
export function EditableProductText({
  as: Tag = "span",
  path,
  value,
  placeholder,
  ariaLabel,
  className,
  multiline,
}: Props) {
  const ctrl = useEditController();
  const ref = useRef<HTMLElement>(null);
  const display = (value ?? "").trim();

  const commit = useCallback(() => {
    if (!ctrl?.patchProduct || !ref.current) return;
    const next = ref.current.innerText.replace(/\u00a0/g, " ").trim();
    if (next !== display) ctrl.patchProduct(path, next);
  }, [ctrl, path, display]);

  useEffect(() => {
    if (!ref.current || document.activeElement === ref.current) return;
    ref.current.textContent = display || "";
  }, [display]);

  if (!ctrl?.patchProduct) {
    return <Tag className={className}>{display || placeholder}</Tag>;
  }

  return (
    <Tag
      ref={ref as never}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={ariaLabel ?? placeholder ?? "Edit product text"}
      data-lp-editable
      data-placeholder={placeholder}
      className={`outline-none focus:ring-2 focus:ring-emerald-400/60 focus:ring-offset-1 empty:before:text-[var(--lp-muted)] empty:before:opacity-60 empty:before:content-[attr(data-placeholder)] ${className ?? ""}`}
      onBlur={commit}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
      }}
    />
  );
}
