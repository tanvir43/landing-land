"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import type { ShowcaseMarketingJson } from "@/lib/showcase-featured";

type TenantOption = { slug: string; name: string };

type LandingOption = { slug: string; title: string; templateId: string | null };

const MARKETING_FIELDS: {
  key: keyof ShowcaseMarketingJson;
  label: string;
  rows?: number;
}[] = [
  { key: "sectionEyebrow", label: "Section eyebrow (small caps line)" },
  { key: "headline", label: "Headline" },
  { key: "body", label: "Body paragraph", rows: 4 },
  { key: "heroExampleLinkText", label: 'Hero — "See a live example" button' },
  { key: "visitStorefrontCta", label: "Visit storefront button" },
  { key: "cardEyebrow", label: "Card — eyebrow" },
  { key: "cardTitle", label: "Card — title" },
  { key: "cardSubtitle", label: "Card — subtitle" },
];

export function ShowcaseFeaturedStorefrontForm({
  initialTenantSlug,
  initialLandingSlug,
  initialMarketing,
}: {
  initialTenantSlug: string;
  initialLandingSlug: string;
  initialMarketing: ShowcaseMarketingJson;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<TenantOption[]>([]);
  const [tenantSlug, setTenantSlug] = useState(initialTenantSlug);
  const [landingSlug, setLandingSlug] = useState(initialLandingSlug);
  const [landingPages, setLandingPages] = useState<LandingOption[]>([]);
  const [loadingPages, setLoadingPages] = useState(false);
  const [marketing, setMarketing] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const { key } of MARKETING_FIELDS) {
      const v = initialMarketing[key];
      if (typeof v === "string") m[key] = v;
    }
    return m;
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/tenants");
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { slug: string; name: string }[];
        if (!cancelled) {
          setTenants(data.map((t) => ({ slug: t.slug, name: t.name })));
        }
      } catch {
        if (!cancelled) toast.error("Could not load tenants");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadLandingPages = useCallback(async (slug: string) => {
    setLoadingPages(true);
    try {
      const res = await fetch(
        `/api/settings/showcase-landing-pages?tenantSlug=${encodeURIComponent(slug)}`,
      );
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { landingPages: LandingOption[] };
      setLandingPages(data.landingPages ?? []);
    } catch {
      toast.error("Could not load landing pages");
      setLandingPages([]);
    } finally {
      setLoadingPages(false);
    }
  }, []);

  useEffect(() => {
    if (!tenantSlug.trim()) return;
    void loadLandingPages(tenantSlug.trim().toLowerCase());
  }, [tenantSlug, loadLandingPages]);

  useEffect(() => {
    if (loadingPages || landingPages.length === 0) return;
    const slugs = new Set(landingPages.map((p) => p.slug));
    if (landingSlug && slugs.has(landingSlug)) return;
    setLandingSlug(landingPages[0]!.slug);
  }, [landingPages, loadingPages, landingSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        showcaseTenantSlug: tenantSlug.trim().toLowerCase(),
        showcaseLandingSlug: landingSlug.trim().toLowerCase(),
        showcaseMarketing: marketing,
      };
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Save failed");
        return;
      }
      toast.success("Featured storefront updated");
      router.refresh();
    } catch {
      toast.error("Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-4 text-sm text-neutral-700">
        <p className="font-medium text-emerald-950">What visitors see on the public marketing homepage</p>
        <p className="mt-1">
          Choose which tenant and which <strong>published</strong> landing page to link from the
          Sniporder homepage. The landing&apos;s template and theme are whatever that page uses in
          the editor — you are picking the page (and thus the design).
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Tenant to feature</label>
        <select
          value={tenantSlug}
          onChange={(e) => {
            const next = e.target.value;
            setTenantSlug(next);
            setLandingSlug("");
          }}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          required
        >
          {tenants.length === 0 ? (
            <option value={tenantSlug}>{tenantSlug || "Loading…"}</option>
          ) : (
            <>
              {tenants.every((t) => t.slug !== tenantSlug) ? (
                <option value={tenantSlug}>{tenantSlug} (current)</option>
              ) : null}
              {tenants.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name} ({t.slug})
                </option>
              ))}
            </>
          )}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Landing page (published)
        </label>
        <select
          value={landingSlug}
          onChange={(e) => setLandingSlug(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          disabled={loadingPages || landingPages.length === 0}
          required
        >
          {loadingPages ? (
            <option value="">Loading pages…</option>
          ) : landingPages.length === 0 ? (
            <option value="">No published landings for this tenant</option>
          ) : (
            landingPages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} — /{p.slug}
                {p.templateId ? ` (${p.templateId})` : ""}
              </option>
            ))
          )}
        </select>
        {landingPages.length > 0 && (
          <p className="mt-1 text-xs text-neutral-500">
            Template id shown for reference; the public URL will be{" "}
            <code className="rounded bg-neutral-100 px-1">
              /landing/{landingSlug}?tenant={tenantSlug}&amp;from=sniporder
            </code>
          </p>
        )}
      </div>

      <details className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-4">
        <summary className="cursor-pointer text-sm font-medium text-neutral-800">
          Optional — custom section copy
        </summary>
        <p className="mt-2 text-xs text-neutral-600">
          Leave blank to auto-fill from the tenant name and sensible defaults.
        </p>
        <div className="mt-4 space-y-4">
          {MARKETING_FIELDS.map(({ key, label, rows }) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-medium text-neutral-600">{label}</label>
              {rows ? (
                <textarea
                  rows={rows}
                  value={marketing[key] ?? ""}
                  onChange={(e) =>
                    setMarketing((m) => ({ ...m, [key]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              ) : (
                <input
                  value={marketing[key] ?? ""}
                  onChange={(e) =>
                    setMarketing((m) => ({ ...m, [key]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
        </div>
      </details>

      <button
        type="submit"
        disabled={loading || !landingSlug || landingPages.length === 0}
        className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save featured storefront"}
      </button>
    </form>
  );
}
