"use client";

import type { MouseEvent } from "react";
import { Plus, X } from "lucide-react";
import {
  DEFAULT_CALL_LABEL,
  DEFAULT_WHATSAPP_LABEL,
  type AnnouncementBar,
} from "@/lib/landing-blocks";
import type { LandingSettings } from "@/components/landing/types";
import { useEditController } from "./edit/EditController";
import { EditableText } from "./edit/EditableText";

const ANN_BLOCK_ID = "__announcement__";

const barShell =
  "relative sticky top-0 z-40 border-b border-[var(--lp-border)] bg-[var(--lp-topbar,var(--lp-primary))] px-3 py-2 pr-10 text-center text-xs text-[var(--lp-topbar-ink,var(--lp-primary-ink))] backdrop-blur sm:px-4 sm:text-sm";

type Props = {
  announcementBar: AnnouncementBar | null;
  settings: LandingSettings;
  waHref: string;
  telHref: string;
  preview?: boolean;
};

export function LandingTopBar({ announcementBar, settings, waHref, telHref, preview }: Props) {
  const editCtrl = useEditController();
  const canEdit = preview && Boolean(editCtrl?.setTopBarHidden);
  const hidden = announcementBar?.hidden === true;

  if (hidden) {
    if (!canEdit) return null;
    return (
      <div
        className={`${barShell} flex items-center justify-center py-2.5`}
        data-lp-topbar-restore
      >
        <button
          type="button"
          onClick={() => editCtrl!.setTopBarHidden!(false)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50/60 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
        >
          <Plus className="h-3.5 w-3.5" />
          টপ বার দেখান
        </button>
      </div>
    );
  }

  const waLabel = announcementBar?.whatsappLabel?.trim() || DEFAULT_WHATSAPP_LABEL;
  const callLabel = announcementBar?.callLabel?.trim() || DEFAULT_CALL_LABEL;
  const customText = announcementBar?.text?.trim();
  const showCustom = announcementBar?.enabled !== false && Boolean(customText);

  const dismissBtn = canEdit ? (
    <button
      type="button"
      title="Hide top bar"
      aria-label="Hide top bar"
      onClick={() => editCtrl!.setTopBarHidden!(true)}
      className="absolute right-2 top-1/2 z-10 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700"
    >
      <X className="h-3.5 w-3.5" />
    </button>
  ) : null;

  if (showCustom) {
    return (
      <div className={`${barShell} break-words`} data-lp-topbar="custom">
        <EditableText
          blockId={ANN_BLOCK_ID}
          path="text"
          announcementKey="text"
          value={announcementBar?.text ?? ""}
          multiline
          className="inline-block min-w-[2ch] text-center outline-none"
          ariaLabel="Announcement bar text"
        />
        {dismissBtn}
      </div>
    );
  }

  const linkClass =
    "min-w-0 max-w-full font-semibold break-all hover:opacity-90 sm:break-normal";
  const waLinkClass = `${linkClass} underline decoration-[var(--lp-accent)]`;
  const preventNav = canEdit ? (e: MouseEvent) => e.preventDefault() : undefined;

  return (
    <div
      className={`${barShell} flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:gap-x-3`}
      data-lp-topbar="default"
    >
      <EditableText
        blockId={ANN_BLOCK_ID}
        path="whatsappLabel"
        announcementKey="whatsappLabel"
        value={waLabel}
        className="hidden min-w-[2ch] outline-none sm:inline"
        ariaLabel="WhatsApp label"
      />
      <a href={waHref} className={waLinkClass} onClick={preventNav}>
        <EditableText
          blockId={ANN_BLOCK_ID}
          path="whatsappNumber"
          settingsKey="whatsappNumber"
          value={settings.whatsappNumber}
          className="min-w-[2ch] outline-none"
          ariaLabel="WhatsApp number"
        />
      </a>
      <span className="opacity-60" aria-hidden>
        |
      </span>
      <a href={telHref} className={linkClass} onClick={preventNav}>
        <EditableText
          blockId={ANN_BLOCK_ID}
          path="callLabel"
          announcementKey="callLabel"
          value={callLabel}
          className="min-w-[2ch] outline-none"
          ariaLabel="Call label"
        />{" "}
        <EditableText
          blockId={ANN_BLOCK_ID}
          path="phoneNumber"
          settingsKey="phoneNumber"
          value={settings.phoneNumber}
          className="min-w-[2ch] outline-none"
          ariaLabel="Phone number"
        />
      </a>
      {dismissBtn}
    </div>
  );
}
