"use client";

import { parseLeadPaste } from "@/lib/parse-lead-paste";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

const SOURCE_OTHER = "__other__";

const SOURCE_OPTIONS: { value: string; label: string }[] = [
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Messenger", label: "Messenger" },
  { value: "Instagram", label: "Instagram" },
  { value: "Facebook", label: "Facebook" },
  { value: "Website / landing", label: "Website / landing" },
  { value: "Referral", label: "Referral" },
  { value: "Phone", label: "Phone" },
  { value: "Walk-in", label: "Walk-in" },
  { value: SOURCE_OTHER, label: "Other…" },
];

export function AddLeadForm() {
  const router = useRouter();
  const [pasteDraft, setPasteDraft] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [productName, setProductName] = useState("");
  const [variantName, setVariantName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [sourcePreset, setSourcePreset] = useState("WhatsApp");
  const [sourceOther, setSourceOther] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [loading, setLoading] = useState(false);

  function effectiveSource(): string {
    return sourcePreset === SOURCE_OTHER ? sourceOther.trim() : sourcePreset;
  }

  function applyPasteExtract() {
    const raw = pasteDraft.trim();
    if (!raw) {
      toast.error("Paste a message or chat snippet first.");
      return;
    }
    const parsed = parseLeadPaste(raw);
    if (parsed.name) setName(parsed.name);
    if (parsed.phone) setPhone(parsed.phone);
    if (parsed.email) setEmail(parsed.email);
    setNotes(raw);
    toast.success("Filled from paste — review fields before saving.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const source = effectiveSource();
    if (sourcePreset === SOURCE_OTHER && !source) {
      toast.error("Enter a source for “Other”.");
      return;
    }
    setLoading(true);
    try {
      const qtyTrimmed = quantity.trim();
      if (qtyTrimmed.length > 0) {
        const n = Number.parseInt(qtyTrimmed, 10);
        if (!Number.isFinite(n) || n < 1 || String(n) !== qtyTrimmed) {
          toast.error("Quantity must be a positive whole number.");
          setLoading(false);
          return;
        }
      }

      const payload: Record<string, string | number | null | undefined> = {
        name: name.trim(),
        phone: phone.trim(),
        source,
      };
      const emailTrimmed = email.trim();
      payload.email = emailTrimmed.length > 0 ? emailTrimmed : null;
      const productTrimmed = productName.trim();
      payload.productName = productTrimmed.length > 0 ? productTrimmed : null;
      const variantTrimmed = variantName.trim();
      payload.variantName = variantTrimmed.length > 0 ? variantTrimmed : null;
      payload.quantity =
        qtyTrimmed.length > 0 ? Number.parseInt(qtyTrimmed, 10) : null;
      const notesTrimmed = notes.trim();
      payload.notes = notesTrimmed.length > 0 ? notesTrimmed : null;
      payload.followUpDate = followUpDate.trim().length > 0 ? followUpDate.trim() : null;

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Failed to create lead");

      setPasteDraft("");
      setName("");
      setPhone("");
      setEmail("");
      setProductName("");
      setVariantName("");
      setQuantity("");
      setSourcePreset("WhatsApp");
      setSourceOther("");
      setNotes("");
      setFollowUpDate("");
      toast.success("Lead added");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create lead");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <h3 className="text-sm font-semibold text-neutral-900">Paste from chat</h3>
        <p className="mt-1 text-xs text-neutral-600">
          Copy a customer message or thread from WhatsApp or Messenger, paste below, then use{" "}
          <strong>Extract &amp; fill</strong> to pull name, phone, and email when possible. Full text is kept in
          notes.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href="https://web.whatsapp.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
          >
            WhatsApp Web
          </a>
          <a
            href="https://business.facebook.com/latest/inbox"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
          >
            Meta inbox (Messenger / IG)
          </a>
        </div>
        <label className="mt-3 block text-sm font-medium text-neutral-700">Raw message / chat</label>
        <textarea
          value={pasteDraft}
          onChange={(e) => setPasteDraft(e.target.value)}
          rows={5}
          className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
          placeholder="Paste here…"
        />
        <button
          type="button"
          onClick={applyPasteExtract}
          className="mt-2 rounded-lg border border-emerald-700 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
        >
          Extract &amp; fill
        </button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Full name"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Phone</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="+880 …"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Optional"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Product name</label>
        <input
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Optional"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Variant</label>
        <input
          value={variantName}
          onChange={(e) => setVariantName(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="e.g. size, color (optional)"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Quantity</label>
        <input
          type="number"
          min={1}
          step={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Optional"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Source</label>
        <select
          value={sourcePreset}
          onChange={(e) => setSourcePreset(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
          required
        >
          {SOURCE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {sourcePreset === SOURCE_OTHER && (
          <input
            value={sourceOther}
            onChange={(e) => setSourceOther(e.target.value)}
            className="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2"
            placeholder="Describe source (required)"
            aria-label="Custom source"
          />
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          placeholder="Optional"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">Follow-up date</label>
        <input
          type="date"
          value={followUpDate}
          onChange={(e) => setFollowUpDate(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Optional — appears under Today&apos;s Follow-ups when due.
        </p>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-emerald-700 px-6 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Add lead"}
      </button>
    </form>
  );
}
