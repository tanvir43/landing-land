"use client";

import Link from "next/link";

import { EditableText } from "@/components/landing-builder/edit/EditableText";
import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  editableLinkClickGuard,
  editableLinkMouseDownGuard,
} from "@/components/landing-builder/edit/editable-link-guard";

import styles from "../ShowcaseHero.module.css";

type Cta = {
  href: string;
  label: string;
  variant: "primary" | "secondary";
  settingsKey?: string;
};

const DEFAULT_CTAS: readonly Cta[] = [
  { href: "/templates", label: "টেমপ্লেট ব্রাউজ করুন", variant: "primary" },
  { href: "/admin/login", label: "শুরু করুন", variant: "secondary" },
] as const;

const M = "__marketing__";

export function CTAGroup({
  items = DEFAULT_CTAS,
  className = "",
}: {
  items?: readonly Cta[];
  className?: string;
}) {
  const editing = Boolean(useEditController());

  return (
    <div
      className={`mt-10 flex flex-col items-stretch gap-4 sm:mt-11 sm:flex-row sm:items-stretch ${styles.enterDelay2} ${className}`}
    >
      {items.map((cta) => (
        <Link
          key={cta.settingsKey ?? cta.href}
          href={cta.href}
          className={
            cta.variant === "primary"
              ? "so-btn-primary h-12 px-7 text-base font-bold leading-none"
              : "so-btn-secondary h-12 px-7 text-base font-semibold leading-none"
          }
          onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
          onClick={(e) => editableLinkClickGuard(editing, e)}
        >
          {cta.settingsKey ? (
            <EditableText
              blockId={M}
              path={cta.settingsKey}
              settingsKey={cta.settingsKey}
              value={cta.label}
              removable
            />
          ) : (
            cta.label
          )}
        </Link>
      ))}
    </div>
  );
}
