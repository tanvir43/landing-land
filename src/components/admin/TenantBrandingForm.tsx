"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { ImageUploadZone } from "@/components/admin/ImageUploadZone";
import type {
  LandingLogoPlacement,
  LandingLogoScope,
  TenantBranding,
  TenantLandingLogoConfig,
} from "@/lib/tenant-branding";

type TemplateOption = { id: string; name: string };

type FormState = {
  displayName: string;
  accentColor: string;
  logoUrl: string;
  landingLogoEnabled: boolean;
  placement: LandingLogoPlacement;
  scope: LandingLogoScope;
  templateOverrides: Record<string, LandingLogoPlacement>;
};

const PLACEMENT_OPTIONS: { value: LandingLogoPlacement; label: string }[] = [
  { value: "none", label: "Hidden" },
  { value: "header", label: "Header" },
  { value: "footer", label: "Footer" },
  { value: "both", label: "Header and footer" },
];

function brandingToFormState(
  tenantName: string,
  branding: TenantBranding,
): FormState {
  const ll = branding.landingLogo;
  return {
    displayName: branding.displayName ?? tenantName,
    accentColor: branding.accentColor ?? "",
    logoUrl: branding.logoUrl ?? "",
    landingLogoEnabled: ll?.enabled !== false,
    placement: ll?.placement ?? "footer",
    scope: ll?.scope ?? "all",
    templateOverrides: { ...(ll?.templateOverrides ?? {}) },
  };
}

export function TenantBrandingForm({
  tenantId,
  slug,
  tenantName,
  initialBranding,
}: {
  tenantId: string;
  slug: string;
  tenantName: string;
  initialBranding: TenantBranding;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FormState>(() =>
    brandingToFormState(tenantName, initialBranding),
  );
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState<TemplateOption[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  const loadTemplates = useCallback(async () => {
    setTemplatesLoading(true);
    try {
      const res = await fetch("/api/landing-templates");
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { id: string; name: string }[];
      const list = (Array.isArray(data) ? data : []).map((t) => ({
        id: t.id,
        name: t.name,
      }));
      setTemplates(list);
    } catch {
      toast.error("Could not load template list");
    } finally {
      setTemplatesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (values.scope === "per-template" && templates.length === 0 && !templatesLoading) {
      void loadTemplates();
    }
  }, [values.scope, templates.length, templatesLoading, loadTemplates]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const landingLogo: TenantLandingLogoConfig = {
        enabled: values.landingLogoEnabled,
        placement: values.placement,
        scope: values.scope,
      };
      if (values.scope === "per-template") {
        landingLogo.templateOverrides = values.templateOverrides;
      }

      const branding: Record<string, unknown> = {
        displayName: values.displayName.trim(),
        accentColor: values.accentColor.trim(),
        logoUrl: values.logoUrl.trim(),
        landingLogo,
      };

      const res = await fetch(`/api/tenants/${tenantId}/branding`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branding }),
      });
      if (!res.ok) throw new Error();
      toast.success("Branding saved");
      router.refresh();
    } catch {
      toast.error("Could not save branding");
    } finally {
      setSaving(false);
    }
  }

  const showLandingLogoOptions = values.logoUrl.trim().length > 0 && values.landingLogoEnabled;

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
      <p className="text-xs text-neutral-500">
        Tenant slug: <span className="font-mono">{slug}</span>
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-neutral-700">Display name</span>
          <input
            value={values.displayName}
            onChange={(e) => setValues((v) => ({ ...v, displayName: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-700">Accent color (hex)</span>
          <div className="mt-1 flex items-center gap-2">
            <input
              value={values.accentColor}
              onChange={(e) => setValues((v) => ({ ...v, accentColor: e.target.value }))}
              placeholder="#065f46"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
            />
            <span
              className="h-9 w-9 shrink-0 rounded-lg border border-neutral-200"
              style={{ backgroundColor: values.accentColor || "transparent" }}
            />
          </div>
        </label>
      </div>

      <div className="mt-6 border-t border-neutral-100 pt-6">
        <h3 className="text-sm font-semibold text-neutral-900">Store logo on landing pages</h3>
        <p className="mt-1 text-sm text-neutral-600">
          Upload your brand mark once. Choose whether it appears in the page header, footer, or
          both — on every template or only on selected templates.
        </p>

        <div className="mt-4">
          <ImageUploadZone
            context="site"
            scopedTenantId={tenantId}
            previewUrl={values.logoUrl || null}
            onUploaded={(r) => setValues((v) => ({ ...v, logoUrl: r.url }))}
            onRemoveImage={() => setValues((v) => ({ ...v, logoUrl: "" }))}
            hint="Transparent PNG or SVG works best. Shown with contain fit in header/footer bars."
            chooseLabel="Upload logo"
          />
          <input
            value={values.logoUrl}
            onChange={(e) => setValues((v) => ({ ...v, logoUrl: e.target.value }))}
            placeholder="Or paste image URL"
            className="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          />
        </div>

        {values.logoUrl.trim() ? (
          <label className="mt-4 flex items-center gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={values.landingLogoEnabled}
              onChange={(e) =>
                setValues((v) => ({ ...v, landingLogoEnabled: e.target.checked }))
              }
              className="rounded border-neutral-300"
            />
            Show logo on published landing pages
          </label>
        ) : null}

        {showLandingLogoOptions ? (
          <div className="mt-5 space-y-4 rounded-lg border border-neutral-200 bg-neutral-50/80 p-4">
            <fieldset>
              <legend className="text-sm font-medium text-neutral-800">Apply to</legend>
              <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="logo-scope"
                    checked={values.scope === "all"}
                    onChange={() => setValues((v) => ({ ...v, scope: "all" }))}
                  />
                  All templates
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="logo-scope"
                    checked={values.scope === "per-template"}
                    onChange={() => {
                      setValues((v) => ({ ...v, scope: "per-template" }));
                      void loadTemplates();
                    }}
                  />
                  Specific templates only
                </label>
              </div>
            </fieldset>

            {values.scope === "all" ? (
              <label className="block text-sm">
                <span className="text-neutral-700">Placement</span>
                <select
                  value={values.placement}
                  onChange={(e) =>
                    setValues((v) => ({
                      ...v,
                      placement: e.target.value as LandingLogoPlacement,
                    }))
                  }
                  className="mt-1 w-full max-w-xs rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                >
                  {PLACEMENT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div>
                <p className="text-sm text-neutral-600">
                  Set placement per template. Templates without a row use{" "}
                  <span className="font-medium">Hidden</span>.
                </p>
                {templatesLoading ? (
                  <p className="mt-3 text-sm text-neutral-500">Loading templates…</p>
                ) : (
                  <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                    {templates.map((t) => {
                      const current = values.templateOverrides[t.id] ?? "none";
                      return (
                        <li
                          key={t.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm"
                        >
                          <span className="min-w-0 font-medium text-neutral-800">{t.name}</span>
                          <select
                            value={current}
                            onChange={(e) => {
                              const placement = e.target.value as LandingLogoPlacement;
                              setValues((v) => {
                                const next = { ...v.templateOverrides };
                                if (placement === "none") delete next[t.id];
                                else next[t.id] = placement;
                                return { ...v, templateOverrides: next };
                              });
                            }}
                            className="rounded-lg border border-neutral-300 px-2 py-1 text-sm"
                          >
                            {PLACEMENT_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="mt-6 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save branding"}
      </button>
    </form>
  );
}
