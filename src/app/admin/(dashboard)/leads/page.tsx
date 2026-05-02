import { prisma } from "@/lib/prisma";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { tenantMayDelete } from "@/lib/api-helpers";

import { AddLeadForm } from "@/components/admin/AddLeadForm";
import { DeleteLeadButton } from "@/components/admin/DeleteLeadButton";
import { LeadQuickStatus } from "@/components/admin/LeadQuickStatus";
import { calendarDateKeyInDhaka } from "@/lib/dhaka-date";

export const metadata = {
  title: "Leads | Sniporder Admin",
};

type LeadRow = {
  id: string;
  name: string;
  phone: string;
  source: string;
  status: string;
  productName: string | null;
  variantName: string | null;
  quantity: number | null;
  notes: string | null;
  followUpDate: string | null;
  createdAt: string;
};

function truncateNotes(text: string | null, max = 72): string {
  if (!text) return "—";
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

function followUpLabel(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-BD", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function AdminLeadsPage() {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  const allowLeadDelete = tenantMayDelete(role);

  const rows = await prisma.lead.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
  });

  const leads: LeadRow[] = rows.map((l) => ({
    id: l.id,
    name: l.name,
    phone: l.phone,
    source: l.source,
    status: l.status,
    productName: l.productName,
    variantName: l.variantName,
    quantity: l.quantity,
    notes: l.notes,
    followUpDate: l.followUpDate ? l.followUpDate.toISOString() : null,
    createdAt: l.createdAt.toISOString(),
  }));

  const todayKey = calendarDateKeyInDhaka(new Date());
  const todaysFollowUps = leads.filter(
    (lead) =>
      lead.followUpDate != null &&
      calendarDateKeyInDhaka(new Date(lead.followUpDate)) === todayKey,
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-900">Leads</h1>
      <p className="mt-1 text-neutral-600">Capture and track leads from campaigns and forms.</p>

      <section className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Add lead</h2>
        <p className="mt-1 text-sm text-neutral-600">Create a new lead record manually.</p>
        <div className="mt-6 max-w-xl">
          <AddLeadForm />
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Today&apos;s Follow-ups</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Leads with a follow-up date of today (Asia/Dhaka).
        </p>
        {todaysFollowUps.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-neutral-200 bg-neutral-50/80 px-4 py-8 text-center text-sm text-neutral-500">
            No follow-ups scheduled for today.
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-lg border border-neutral-200">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Variant</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {todaysFollowUps.map((lead) => (
                  <tr key={lead.id} className="hover:bg-neutral-50/80">
                    <td className="px-4 py-2 font-medium text-neutral-900">{lead.name}</td>
                    <td className="px-4 py-2">{lead.phone}</td>
                    <td className="max-w-[140px] truncate px-4 py-2 text-neutral-700" title={lead.productName ?? undefined}>
                      {lead.productName ?? "—"}
                    </td>
                    <td className="max-w-[120px] truncate px-4 py-2 text-neutral-700" title={lead.variantName ?? undefined}>
                      {lead.variantName ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-neutral-700">{lead.quantity ?? "—"}</td>
                    <td className="px-4 py-2">{lead.source}</td>
                    <td className="px-4 py-2">
                      <LeadQuickStatus leadId={lead.id} currentStatus={lead.status} />
                    </td>
                    <td className="max-w-xs px-4 py-2 text-neutral-600" title={lead.notes ?? undefined}>
                      {truncateNotes(lead.notes)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-8 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Variant</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Follow-up</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-neutral-500">
                    No leads yet.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-neutral-50/80">
                    <td className="px-4 py-2 font-medium text-neutral-900">{lead.name}</td>
                    <td className="px-4 py-2">{lead.phone}</td>
                    <td className="max-w-[140px] truncate px-4 py-2 text-neutral-700" title={lead.productName ?? undefined}>
                      {lead.productName ?? "—"}
                    </td>
                    <td className="max-w-[120px] truncate px-4 py-2 text-neutral-700" title={lead.variantName ?? undefined}>
                      {lead.variantName ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-neutral-700">{lead.quantity ?? "—"}</td>
                    <td className="px-4 py-2">{lead.source}</td>
                    <td className="px-4 py-2">
                      <LeadQuickStatus leadId={lead.id} currentStatus={lead.status} />
                    </td>
                    <td className="px-4 py-2 text-neutral-600">{followUpLabel(lead.followUpDate)}</td>
                    <td className="px-4 py-2 text-neutral-500">
                      {new Date(lead.createdAt).toLocaleString("en-BD", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-2">
                      <DeleteLeadButton leadId={lead.id} allowDelete={allowLeadDelete} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
