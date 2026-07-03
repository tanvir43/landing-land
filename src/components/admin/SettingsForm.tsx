"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import { deleteTenantImageClient } from "@/lib/images/client-delete";

export type SettingsFormData = {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroBannerUrl: string | null;
  whatsappNumber: string;
  phoneNumber: string;
  deliveryChargeDefault: number;
  deliveryZonesEnabled: boolean;
  deliveryChargeInside: number;
  deliveryChargeOutside: number;
  deliveryZoneInsideLabel: string;
  deliveryZoneOutsideLabel: string;
  trustBadge1: string;
  trustBadge2: string;
  trustBadge3: string;
  footerNote: string | null;
  footerCompanyName: string;
  footerAddress: string;
  footerContactHeading: string;
  footerStoreLabel: string;
  footerStoreUrl: string;
  footerStoreLinkText: string;
  footerCopyrightLine: string | null;
};

export function SettingsForm({ initial }: { initial: SettingsFormData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(initial);
  const [bannerAssetId, setBannerAssetId] = useState<string | undefined>(undefined);

  function set<K extends keyof SettingsFormData>(key: K, value: SettingsFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function removeBanner() {
    if (bannerAssetId) {
      await deleteTenantImageClient(bannerAssetId);
    }
    setBannerAssetId(undefined);
    set("heroBannerUrl", null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Settings saved");
      router.refresh();
    } catch {
      toast.error("Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Hero title</label>
        <input
          value={form.heroTitle}
          onChange={(e) => set("heroTitle", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Hero subtitle</label>
        <textarea
          rows={3}
          value={form.heroSubtitle}
          onChange={(e) => set("heroSubtitle", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Hero CTA button text</label>
        <input
          value={form.heroCtaText}
          onChange={(e) => set("heroCtaText", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-neutral-700">Hero banner image</label>
        <ImageUploadZone
          context="site"
          previousImageId={bannerAssetId}
          previewUrl={form.heroBannerUrl}
          onUploaded={(r) => {
            set("heroBannerUrl", r.url);
            setBannerAssetId(r.imageId);
          }}
          hint="Site-wide hero — JPEG, PNG, or WebP. Super-admin only (Cloudinary folder: platform/site-settings)."
          chooseLabel="Upload banner"
        />
        <input
          className="mt-2 w-full max-w-lg rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          placeholder="Or paste image URL"
          value={form.heroBannerUrl ?? ""}
          onChange={(e) => {
            const v = e.target.value.trim();
            setBannerAssetId(undefined);
            set("heroBannerUrl", v.length ? v : null);
          }}
        />
        {form.heroBannerUrl ? (
          <button
            type="button"
            onClick={() => void removeBanner()}
            className="mt-2 text-sm text-red-600 hover:underline"
          >
            Remove banner
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">WhatsApp number</label>
          <input
            value={form.whatsappNumber}
            onChange={(e) => set("whatsappNumber", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Phone number</label>
          <input
            value={form.phoneNumber}
            onChange={(e) => set("phoneNumber", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Default delivery charge (৳)
        </label>
        <input
          type="number"
          min={0}
          step={1}
          value={form.deliveryChargeDefault}
          onChange={(e) => set("deliveryChargeDefault", Number(e.target.value))}
          className="w-full max-w-xs rounded-lg border border-neutral-300 px-3 py-2"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Used only when zone-based delivery below is turned off.
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4">
        <label className="flex items-center gap-2 text-sm font-medium text-neutral-800">
          <input
            type="checkbox"
            checked={form.deliveryZonesEnabled}
            onChange={(e) => set("deliveryZonesEnabled", e.target.checked)}
            className="h-4 w-4 accent-emerald-700"
          />
          Enable zone-based delivery (inside / outside Dhaka)
        </label>
        <p className="mt-1 text-xs text-neutral-500">
          When enabled, every theme&apos;s checkout shows two delivery options and applies the
          matching charge automatically.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Inside-zone label
            </label>
            <input
              value={form.deliveryZoneInsideLabel}
              onChange={(e) => set("deliveryZoneInsideLabel", e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              placeholder="ঢাকার ভিতরে"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Inside-zone charge (৳)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={form.deliveryChargeInside}
              onChange={(e) => set("deliveryChargeInside", Number(e.target.value))}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Outside-zone label
            </label>
            <input
              value={form.deliveryZoneOutsideLabel}
              onChange={(e) => set("deliveryZoneOutsideLabel", e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
              placeholder="ঢাকার বাহিরে"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Outside-zone charge (৳)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={form.deliveryChargeOutside}
              onChange={(e) => set("deliveryChargeOutside", Number(e.target.value))}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(["trustBadge1", "trustBadge2", "trustBadge3"] as const).map((k) => (
          <div key={k}>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Trust badge {k.slice(-1)}
            </label>
            <input
              value={form[k]}
              onChange={(e) => set(k, e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Footer note (optional)</label>
        <textarea
          rows={2}
          value={form.footerNote ?? ""}
          onChange={(e) => set("footerNote", e.target.value || null)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>

      <h3 className="border-t border-neutral-200 pt-6 text-sm font-semibold text-neutral-900">
        Footer (address and contact)
      </h3>
      <p className="text-sm text-neutral-600">
        Shown in the bar below the landing template blocks: company name, address, phone/WhatsApp, and main store
        link.
      </p>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Company / brand name</label>
        <input
          value={form.footerCompanyName}
          onChange={(e) => set("footerCompanyName", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Address</label>
        <textarea
          rows={2}
          value={form.footerAddress}
          onChange={(e) => set("footerAddress", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Contact column heading</label>
        <input
          value={form.footerContactHeading}
          onChange={(e) => set("footerContactHeading", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Contact"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Main store label</label>
          <input
            value={form.footerStoreLabel}
            onChange={(e) => set("footerStoreLabel", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="Main store:"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Store link text</label>
          <input
            value={form.footerStoreLinkText}
            onChange={(e) => set("footerStoreLinkText", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="yoursite.com"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Store URL</label>
        <input
          value={form.footerStoreUrl}
          onChange={(e) => set("footerStoreUrl", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          placeholder="https://"
        />
        <p className="mt-1 text-xs text-neutral-500">Leave empty to hide the main store line.</p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Copyright line (optional)</label>
        <input
          value={form.footerCopyrightLine ?? ""}
          onChange={(e) => set("footerCopyrightLine", e.target.value || null)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder={`© ${new Date().getFullYear()} …`}
        />
        <p className="mt-1 text-xs text-neutral-500">
          If empty, uses: © {new Date().getFullYear()} {form.footerCompanyName || "…"}. All rights reserved.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {loading ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
