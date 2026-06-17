"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import type { TenantTrackingSettings } from "@/lib/tenant-tracking-settings";

export function TenantMetaPixelForm({
  tenantId,
  slug,
  initial,
}: {
  tenantId: string;
  slug: string;
  initial: TenantTrackingSettings;
}) {
  const router = useRouter();
  const [metaPixelEnabled, setMetaPixelEnabled] = useState(initial.metaPixelEnabled === true);
  const [defaultMetaPixelId, setDefaultMetaPixelId] = useState(initial.defaultMetaPixelId ?? "");
  const [googleAnalyticsMeasurementId, setGoogleAnalyticsMeasurementId] = useState(
    initial.googleAnalyticsMeasurementId ?? "",
  );
  const [metaConversionsApiEnabled, setMetaConversionsApiEnabled] = useState(
    initial.metaConversionsApiEnabled !== false,
  );
  const [metaConversionsAccessToken, setMetaConversionsAccessToken] = useState("");
  const [clearMetaConversionsAccessToken, setClearMetaConversionsAccessToken] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/tracking-settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metaPixelEnabled,
          defaultMetaPixelId: defaultMetaPixelId.trim(),
          googleAnalyticsMeasurementId: googleAnalyticsMeasurementId.trim(),
          metaConversionsApiEnabled,
          ...(clearMetaConversionsAccessToken
            ? { clearMetaConversionsAccessToken: true }
            : metaConversionsAccessToken.trim().length >= 20
              ? { metaConversionsAccessToken: metaConversionsAccessToken.trim() }
              : {}),
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(typeof j.error === "string" ? j.error : "Save failed");
      }
      toast.success("Marketing settings saved");
      setMetaConversionsAccessToken("");
      setClearMetaConversionsAccessToken(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-neutral-900">Marketing — Tracking</h2>
      <p className="mt-1 text-xs text-neutral-500">
        Tenant: <span className="font-mono">{slug}</span>
      </p>
      <p className="mt-2 text-sm text-neutral-600">
        Default Meta Pixel and Google Analytics for all published landing pages. Pages can optionally
        override Meta Pixel in the landing editor (Tracking).
      </p>

      <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={metaPixelEnabled}
          onChange={(e) => setMetaPixelEnabled(e.target.checked)}
        />
        <span>
          <span className="font-medium text-neutral-800">Enable Meta Pixel</span>
          <span className="mt-0.5 block text-xs font-normal text-neutral-600">
            When off, the tenant default pixel is not used. Landings that set a custom pixel in the page editor still
            load the Meta script for that id.
          </span>
        </span>
      </label>

      <label className="mt-4 block text-sm">
        <span className="text-neutral-700">Default pixel ID (numeric)</span>
        <input
          value={defaultMetaPixelId}
          onChange={(e) => setDefaultMetaPixelId(e.target.value)}
          placeholder="123456789012345"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
        />
        <span className="mt-1 block text-xs text-neutral-500">
          Used when the browser pixel is enabled, and for Conversions API (server) when a CAPI token is saved — even if
          “Enable Meta Pixel” is off.
        </span>
      </label>

      <label className="mt-6 block text-sm">
        <span className="text-neutral-700">Google Analytics Measurement ID</span>
        <input
          value={googleAnalyticsMeasurementId}
          onChange={(e) => setGoogleAnalyticsMeasurementId(e.target.value)}
          placeholder="G-ABC123XYZ"
          className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
        />
        <span className="mt-1 block text-xs text-neutral-500">
          Optional. GA4 Measurement ID from Google Analytics → Admin → Data streams. Example:{" "}
          <span className="font-mono">G-ABC123XYZ</span>
        </span>
      </label>

      <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <p className="text-sm font-medium text-neutral-800">Conversions API (server-side)</p>
        <p className="mt-1 text-xs text-neutral-600">
          Paste the access token from Meta Events Manager → your pixel → Settings → Conversions API. It is stored only
          on the server and used when buyers complete checkout so events can be sent to Meta with the same{" "}
          <span className="font-mono">event_id</span> as the browser pixel (deduplication). This is independent of the
          browser pixel switch above. If <span className="font-medium">Enable Meta Pixel</span> is off, the Test
          events tab will not show browser hits — set <span className="font-mono">META_CONVERSIONS_TEST_EVENT_CODE</span>{" "}
          on the server (same code as in Events Manager → Test events) so server Purchase events appear there.
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={metaConversionsApiEnabled}
            onChange={(e) => setMetaConversionsApiEnabled(e.target.checked)}
          />
          <span>
            <span className="font-medium text-neutral-800">Enable Conversions API</span>
            <span className="mt-0.5 block text-xs font-normal text-neutral-600">
              When off, checkout events are not sent with the tenant token, even if a token is saved. Page-only tokens
              (landing editor → Tracking) still apply when that page enables Conversions API and uses a custom token.
            </span>
          </span>
        </label>
        {initial.metaConversionsAccessTokenSet ? (
          <p className="mt-2 text-xs font-medium text-emerald-800">A token is saved for this tenant.</p>
        ) : (
          <p className="mt-2 text-xs text-amber-800">No token saved — only browser pixel events will fire.</p>
        )}
        <label className="mt-3 block text-sm">
          <span className="text-neutral-700">New access token (optional)</span>
          <input
            type="password"
            autoComplete="off"
            value={metaConversionsAccessToken}
            onChange={(e) => {
              setMetaConversionsAccessToken(e.target.value);
              if (e.target.value) setClearMetaConversionsAccessToken(false);
            }}
            placeholder="Leave blank to keep the current token"
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm"
            disabled={!metaConversionsApiEnabled}
          />
        </label>
        <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={clearMetaConversionsAccessToken}
            onChange={(e) => {
              setClearMetaConversionsAccessToken(e.target.checked);
              if (e.target.checked) setMetaConversionsAccessToken("");
            }}
            disabled={!metaConversionsApiEnabled}
          />
          <span className="text-neutral-700">Remove saved Conversions API token</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="mt-6 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save marketing settings"}
      </button>
    </form>
  );
}
