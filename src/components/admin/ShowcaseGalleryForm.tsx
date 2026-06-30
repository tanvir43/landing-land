"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import type { ShowcaseGalleryItem } from "@/lib/showcase-gallery";

type PublishedPage = {
  slug: string;
  title: string;
  templateId: string | null;
  tenantSlug: string;
  tenantName: string;
};

function keyOf(item: { tenantSlug: string; landingSlug: string }) {
  return `${item.tenantSlug}/${item.landingSlug}`;
}

export function ShowcaseGalleryForm({
  initialGallery,
}: {
  initialGallery: ShowcaseGalleryItem[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingPages, setLoadingPages] = useState(true);
  const [available, setAvailable] = useState<PublishedPage[]>([]);
  const [selected, setSelected] = useState<ShowcaseGalleryItem[]>(initialGallery);
  const [picker, setPicker] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/settings/showcase-landing-pages");
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { landingPages: PublishedPage[] };
        if (!cancelled) setAvailable(data.landingPages ?? []);
      } catch {
        if (!cancelled) toast.error("Could not load published landing pages");
      } finally {
        if (!cancelled) setLoadingPages(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const pageByKey = useMemo(() => {
    const map = new Map<string, PublishedPage>();
    for (const p of available) {
      map.set(keyOf({ tenantSlug: p.tenantSlug, landingSlug: p.slug }), p);
    }
    return map;
  }, [available]);

  const selectedKeys = useMemo(() => new Set(selected.map(keyOf)), [selected]);

  const remaining = available.filter(
    (p) => !selectedKeys.has(keyOf({ tenantSlug: p.tenantSlug, landingSlug: p.slug })),
  );

  function addPicked() {
    if (!picker) return;
    const page = pageByKey.get(picker);
    if (!page) return;
    setSelected((prev) => [
      ...prev,
      { tenantSlug: page.tenantSlug, landingSlug: page.slug },
    ]);
    setPicker("");
  }

  function removeAt(index: number) {
    setSelected((prev) => prev.filter((_, i) => i !== index));
  }

  function move(index: number, dir: -1 | 1) {
    setSelected((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showcaseGallery: selected }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Save failed");
        return;
      }
      toast.success("Homepage gallery updated");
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
        <p className="font-medium text-emerald-950">Live previews on the public homepage</p>
        <p className="mt-1">
          Pick which <strong>published</strong> landing pages appear as live preview cards on the
          Sniporder marketing homepage (<code className="rounded bg-neutral-100 px-1">/</code>).
          Visitors see a scaled-down live preview and can click to open the full page. Drag the
          order with the arrows.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Add a published landing page
        </label>
        <div className="flex gap-2">
          <select
            value={picker}
            onChange={(e) => setPicker(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            disabled={loadingPages || remaining.length === 0}
          >
            {loadingPages ? (
              <option value="">Loading…</option>
            ) : remaining.length === 0 ? (
              <option value="">No more published landing pages</option>
            ) : (
              <>
                <option value="">Select a landing page…</option>
                {remaining.map((p) => (
                  <option
                    key={keyOf({ tenantSlug: p.tenantSlug, landingSlug: p.slug })}
                    value={keyOf({ tenantSlug: p.tenantSlug, landingSlug: p.slug })}
                  >
                    {p.tenantName} — {p.title} (/{p.slug})
                  </option>
                ))}
              </>
            )}
          </select>
          <button
            type="button"
            onClick={addPicked}
            disabled={!picker}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-neutral-700">
          Selected pages ({selected.length})
        </p>
        {selected.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">
            No pages selected yet. The homepage gallery section stays hidden until you add at least
            one.
          </p>
        ) : (
          <ul className="space-y-2">
            {selected.map((item, index) => {
              const page = pageByKey.get(keyOf(item));
              return (
                <li
                  key={keyOf(item)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {page ? page.title : item.landingSlug}
                      {!page && (
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">
                          unpublished / missing
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {page ? `${page.tenantName} · ` : ""}
                      /landing/{item.landingSlug}?tenant={item.tenantSlug}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      className="rounded p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === selected.length - 1}
                      className="rounded p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAt(index)}
                      className="rounded p-1.5 text-red-500 transition hover:bg-red-50"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save homepage gallery"}
      </button>
    </form>
  );
}
