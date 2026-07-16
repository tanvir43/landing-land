"use client";

import Link from "next/link";
import { BarChart3 } from "lucide-react";

import { useEditController } from "@/components/landing-builder/edit/EditController";
import {
  editableLinkClickGuard,
  editableLinkMouseDownGuard,
} from "@/components/landing-builder/edit/editable-link-guard";
import {
  MarketingAddButton,
  MarketingRemoveChipButton,
} from "@/components/showcase/edit/MarketingSectionChrome";
import { useMarketingEdit } from "@/components/showcase/edit/MarketingEditContext";
import type { MarketingNavLink } from "@/lib/marketing-homepage-layout";

function NavLinkItem({ link }: { link: MarketingNavLink }) {
  const editing = Boolean(useEditController());
  const edit = useMarketingEdit();

  return (
    <div className="group/mkt-item relative">
      <MarketingRemoveChipButton
        label="Remove link"
        onClick={() => edit?.removeNavLink(link.id)}
      />
      <Link
        href={link.href}
        className="so-nav-link"
        onMouseDown={(e) => editableLinkMouseDownGuard(editing, e)}
        onClick={(e) => editableLinkClickGuard(editing, e)}
      >
        {edit ? (
          <span
            contentEditable
            suppressContentEditableWarning
            className="outline-none"
            data-lp-editable
            onBlur={(e) => {
              const next = e.currentTarget.textContent ?? "";
              if (next.trim() && next !== link.label) {
                edit.updateNavLink(link.id, { label: next.trim() });
              }
            }}
          >
            {link.label}
          </span>
        ) : (
          link.label
        )}
      </Link>
      {edit ? (
        <input
          type="text"
          value={link.href}
          onChange={(e) => edit.updateNavLink(link.id, { href: e.target.value })}
          className="mt-1 w-full max-w-[10rem] rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] text-neutral-500"
          aria-label="Link URL"
        />
      ) : null}
    </div>
  );
}

export function MarketingHeader({
  children,
  navLinks,
}: {
  children?: React.ReactNode;
  navLinks?: MarketingNavLink[];
}) {
  const edit = useMarketingEdit();
  const useEditableNav = Array.isArray(navLinks);

  return (
    <header className="so-marketing-header">
      <div className="so-marketing-container flex items-center justify-between gap-4 py-3.5">
        <Link href="/" className="so-marketing-logo group shrink-0">
          <span className="so-marketing-logo-mark">
            <BarChart3 className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="text-xl font-bold tracking-tight text-neutral-900 transition-colors duration-200 ease-out group-hover:text-neutral-700">
            Sniporder
          </span>
        </Link>
        {useEditableNav ? (
          <nav className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
            {navLinks.map((link) => (
              <NavLinkItem key={link.id} link={link} />
            ))}
            <MarketingAddButton label="Add link" onClick={() => edit?.addNavLink()} />
          </nav>
        ) : (
          children
        )}
      </div>
    </header>
  );
}
