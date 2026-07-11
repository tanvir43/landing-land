"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { TenantDomainsPanel } from "@/components/admin/TenantDomainsPanel";

type Branding = { displayName?: string; accentColor?: string; logoUrl?: string };

type TenantRow = {
  id: string;
  slug: string;
  name: string;
  plan: string;
  isActive: boolean;
  deletedAt: string | null;
  customDomain: string | null;
  branding: Branding;
  counts: {
    adminUsers: number;
    products: number;
    landingPages: number;
    orders: number;
  };
  createdAt: string;
};

type TenantAdmin = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
};

export function TenantsManager({
  tenants,
  storefrontCnameTarget = "shops.sniporder.com",
}: {
  tenants: TenantRow[];
  storefrontCnameTarget?: string;
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showRemoved, setShowRemoved] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [hardDeleteTarget, setHardDeleteTarget] = useState<TenantRow | null>(null);
  const [hardDeleteConfirm, setHardDeleteConfirm] = useState("");

  const visibleTenants = showRemoved
    ? tenants
    : tenants.filter((t) => !t.deletedAt);

  async function softRemove(tenant: TenantRow) {
    const label = tenant.branding.displayName || tenant.name;
    if (
      !confirm(
        `Soft remove "${label}"?\n\nThe tenant will be hidden and blocked from login/storefront. Data is kept and can be restored later.`,
      )
    ) {
      return;
    }

    setRemovingId(tenant.id);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}?mode=soft`, { method: "DELETE" });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Tenant soft removed");
      if (expandedId === tenant.id) setExpandedId(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove tenant");
    } finally {
      setRemovingId(null);
    }
  }

  async function restoreTenant(tenant: TenantRow) {
    setRemovingId(tenant.id);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restore: true }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Tenant restored");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not restore tenant");
    } finally {
      setRemovingId(null);
    }
  }

  async function hardRemove(tenant: TenantRow) {
    if (hardDeleteConfirm.trim().toLowerCase() !== tenant.slug.toLowerCase()) {
      toast.error("Type the tenant slug exactly to confirm permanent deletion");
      return;
    }

    setRemovingId(tenant.id);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}?mode=hard`, { method: "DELETE" });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Tenant permanently deleted");
      setHardDeleteTarget(null);
      setHardDeleteConfirm("");
      if (expandedId === tenant.id) setExpandedId(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete tenant");
    } finally {
      setRemovingId(null);
    }
  }

  async function impersonate(tenantId: string) {
    setSwitchingId(tenantId);
    try {
      const res = await fetch("/api/tenants/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId }),
      });
      if (!res.ok) throw new Error();
      toast.success("Now viewing as tenant");
      router.push("/admin");
      router.refresh();
    } catch {
      toast.error("Could not switch tenant");
    } finally {
      setSwitchingId(null);
    }
  }

  async function toggleActive(tenant: TenantRow) {
    try {
      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !tenant.isActive }),
      });
      if (!res.ok) throw new Error();
      toast.success(tenant.isActive ? "Tenant suspended" : "Tenant reactivated");
      router.refresh();
    } catch {
      toast.error("Could not update tenant");
    }
  }

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const slug = String(form.get("slug") ?? "").trim().toLowerCase();
    const name = String(form.get("name") ?? "").trim();
    const plan = String(form.get("plan") ?? "free").trim();
    const accentColor = String(form.get("accentColor") ?? "").trim();

    if (!slug || !name) {
      toast.error("Slug and name are required");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          plan,
          branding: accentColor ? { displayName: name, accentColor } : { displayName: name },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Tenant created");
      setShowCreate(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create tenant");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-neutral-600">
          <input
            type="checkbox"
            checked={showRemoved}
            onChange={(e) => setShowRemoved(e.target.checked)}
            className="rounded border-neutral-300 text-emerald-700 focus:ring-emerald-600"
          />
          Show soft-removed tenants
        </label>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {showCreate ? "Cancel" : "New tenant"}
        </button>
      </div>

      {showCreate ? (
        <form
          onSubmit={onCreate}
          className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-neutral-900">Create tenant</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-neutral-700">Slug</span>
              <input
                name="slug"
                required
                placeholder="acme"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Display name</span>
              <input
                name="name"
                required
                placeholder="Acme Foods"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Plan</span>
              <input
                name="plan"
                defaultValue="free"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Accent color (hex)</span>
              <input
                name="accentColor"
                placeholder="#065f46"
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="mt-6 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {creating ? "Creating…" : "Create tenant"}
          </button>
        </form>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Tenant</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Usage</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visibleTenants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-neutral-500">
                    {tenants.length === 0
                      ? "No tenants yet. Create your first one to start onboarding customers."
                      : "No active tenants. Enable “Show soft-removed tenants” to see removed workspaces."}
                  </td>
                </tr>
              ) : (
                visibleTenants.map((t) => {
                  const isExpanded = expandedId === t.id;
                  const isRemoved = Boolean(t.deletedAt);
                  const isBusy = removingId === t.id;
                  return (
                    <Fragment key={t.id}>
                      <tr className={`hover:bg-neutral-50/80 ${isRemoved ? "bg-red-50/40" : ""}`}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-neutral-900">
                            {t.branding.displayName || t.name}
                          </p>
                          <p className="font-mono text-xs text-neutral-500">{t.slug}</p>
                          {t.customDomain ? (
                            <p className="mt-0.5 font-mono text-xs text-emerald-700">
                              {t.customDomain}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 capitalize text-neutral-700">{t.plan}</td>
                        <td className="px-4 py-3 text-xs text-neutral-600">
                          {t.counts.adminUsers} admin · {t.counts.products} products ·{" "}
                          {t.counts.landingPages} landings · {t.counts.orders} orders
                        </td>
                        <td className="px-4 py-3">
                          {isRemoved ? (
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                              Removed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleActive(t)}
                              disabled={isBusy}
                              className={`rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-60 ${
                                t.isActive
                                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
                              }`}
                            >
                              {t.isActive ? "Active" : "Suspended"}
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId((current) => (current === t.id ? null : t.id))
                              }
                              className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                            >
                              {isExpanded ? "Hide" : "Manage"}
                            </button>
                            <button
                              type="button"
                              onClick={() => impersonate(t.id)}
                              disabled={switchingId === t.id || isRemoved}
                              className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
                            >
                              {switchingId === t.id ? "Switching…" : "View as tenant"}
                            </button>
                            {!isRemoved ? (
                              <button
                                type="button"
                                onClick={() => void softRemove(t)}
                                disabled={isBusy}
                                className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50 disabled:opacity-60"
                              >
                                {isBusy ? "Removing…" : "Soft remove"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void restoreTenant(t)}
                                disabled={isBusy}
                                className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
                              >
                                {isBusy ? "Restoring…" : "Restore"}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setHardDeleteTarget(t);
                                setHardDeleteConfirm("");
                              }}
                              disabled={isBusy}
                              className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                            >
                              Hard delete
                            </button>
                            <Link
                              href={`/admin/tenants/${t.id}/template-access`}
                              className="inline-flex rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                              title="Hide or unlock themes for this tenant only"
                            >
                              Themes (this tenant)
                            </Link>
                          </div>
                        </td>
                      </tr>
                      {isExpanded ? (
                        <tr className="bg-neutral-50/40">
                          <td colSpan={5} className="px-4 py-4 space-y-6">
                            <TenantDomainsPanel
                              tenantId={t.id}
                              tenantSlug={t.slug}
                              cnameTarget={storefrontCnameTarget}
                              guidelineVariant="super_admin"
                            />
                            <TenantAdminsPanel tenantId={t.id} tenantName={t.name} />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {hardDeleteTarget ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-neutral-900">Permanently delete tenant?</h2>
            <p className="mt-2 text-sm text-neutral-600">
              This will delete{" "}
              <strong>{hardDeleteTarget.branding.displayName || hardDeleteTarget.name}</strong> (
              <span className="font-mono">{hardDeleteTarget.slug}</span>) and all related products,
              landing pages, orders, leads, admins, and domains. This cannot be undone.
            </p>
            <label className="mt-4 block text-sm">
              <span className="font-medium text-neutral-700">
                Type <span className="font-mono">{hardDeleteTarget.slug}</span> to confirm
              </span>
              <input
                value={hardDeleteConfirm}
                onChange={(e) => setHardDeleteConfirm(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                placeholder={hardDeleteTarget.slug}
                autoFocus
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setHardDeleteTarget(null);
                  setHardDeleteConfirm("");
                }}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void hardRemove(hardDeleteTarget)}
                disabled={
                  removingId === hardDeleteTarget.id ||
                  hardDeleteConfirm.trim().toLowerCase() !== hardDeleteTarget.slug.toLowerCase()
                }
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {removingId === hardDeleteTarget.id ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TenantAdminsPanel({
  tenantId,
  tenantName,
}: {
  tenantId: string;
  tenantName: string;
}) {
  const router = useRouter();
  const [admins, setAdmins] = useState<TenantAdmin[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resetId, setResetId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [revealError, setRevealError] = useState<Record<string, string>>({});
  const [revealingId, setRevealingId] = useState<string | null>(null);
  const [assigningId, setAssigningId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as TenantAdmin[];
      setAdmins(data);
    } catch {
      toast.error("Could not load tenant admins");
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim().toLowerCase();
    const name = String(data.get("name") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!email || !name || !password) {
      toast.error("Email, name and password are required");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Tenant admin created");
      form.reset();
      await load();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create admin");
    } finally {
      setSubmitting(false);
    }
  }

  async function onResetPassword(userId: string) {
    if (resetPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: resetPassword }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Password updated");
      setResetId(null);
      setResetPassword("");
      setRevealed((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      setRevealError((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reset password");
    }
  }

  async function onShowPassword(userId: string) {
    if (revealed[userId]) {
      setRevealed((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      return;
    }
    setRevealingId(userId);
    setRevealError((prev) => {
      const next = { ...prev };
      delete next[userId];
      return next;
    });
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users/${userId}/password`, {
        cache: "no-store",
      });
      const body = (await res.json().catch(() => ({}))) as {
        password?: string;
        error?: string;
      };
      if (res.status === 410) {
        setRevealError((prev) => ({
          ...prev,
          [userId]:
            body.error ?? "Password not stored. Reset password to enable viewing.",
        }));
        return;
      }
      if (!res.ok || typeof body.password !== "string") {
        throw new Error(body.error || "Failed to reveal password");
      }
      setRevealed((prev) => ({ ...prev, [userId]: body.password! }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reveal password");
    } finally {
      setRevealingId(null);
    }
  }

  async function onCopyPassword(userId: string) {
    const value = revealed[userId];
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Password copied");
    } catch {
      toast.error("Could not copy password");
    }
  }

  async function onSetTenantSuperAdmin(userId: string) {
    setAssigningId(userId);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users/${userId}/set-tenant-super-admin`, {
        method: "POST",
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Tenant super admin updated");
      await load();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to assign");
    } finally {
      setAssigningId(null);
    }
  }

  async function onDelete(userId: string, email: string) {
    if (!confirm(`Delete admin ${email}? They will lose access to ${tenantName}.`)) return;
    setDeletingId(userId);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/users/${userId}`, {
        method: "DELETE",
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Failed");
      toast.success("Admin deleted");
      await load();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete admin");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-neutral-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-neutral-900">
          Add admin for {tenantName}
        </h3>
        <p className="mt-1 text-xs text-neutral-500">
          Creates login credentials. Share the email and password with the tenant owner; they
          log in at <span className="font-mono">/admin/login</span>.
        </p>
        <form onSubmit={onCreate} className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            name="email"
            type="email"
            required
            placeholder="owner@example.com"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            name="name"
            required
            placeholder="Full name"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            name="password"
            type="text"
            required
            minLength={8}
            placeholder="Password (min 8)"
            className="rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting ? "Creating…" : "Create admin"}
          </button>
        </form>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Existing admins
        </div>
        {loading ? (
          <p className="px-4 py-6 text-sm text-neutral-500">Loading…</p>
        ) : admins && admins.length > 0 ? (
          <ul className="divide-y divide-neutral-100">
            {admins.map((a) => {
              const isResetting = resetId === a.id;
              const shownPassword = revealed[a.id];
              const revealMessage = revealError[a.id];
              return (
                <li key={a.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-neutral-900">{a.name}</p>
                      <p className="font-mono text-xs text-neutral-500">{a.email}</p>
                      {a.role === "tenant_super_admin" ? (
                        <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
                          Tenant super admin
                        </span>
                      ) : (
                        <span className="mt-1 inline-block rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {a.role !== "tenant_super_admin" ? (
                        <button
                          type="button"
                          onClick={() => void onSetTenantSuperAdmin(a.id)}
                          disabled={assigningId === a.id}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                        >
                          {assigningId === a.id ? "Updating…" : "Set as tenant super admin"}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onShowPassword(a.id)}
                        disabled={revealingId === a.id}
                        className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                      >
                        {revealingId === a.id
                          ? "Loading…"
                          : shownPassword
                            ? "Hide password"
                            : "Show password"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResetId(isResetting ? null : a.id);
                          setResetPassword("");
                        }}
                        className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                      >
                        {isResetting ? "Cancel" : "Reset password"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(a.id, a.email)}
                        disabled={deletingId === a.id}
                        className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        {deletingId === a.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </div>

                  {shownPassword ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <code className="flex-1 min-w-[220px] rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 font-mono text-sm text-emerald-900">
                        {shownPassword}
                      </code>
                      <button
                        type="button"
                        onClick={() => onCopyPassword(a.id)}
                        className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                      >
                        Copy
                      </button>
                    </div>
                  ) : null}

                  {revealMessage ? (
                    <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      {revealMessage}
                    </p>
                  ) : null}

                  {isResetting ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        minLength={8}
                        placeholder="New password (min 8)"
                        className="flex-1 min-w-[220px] rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => onResetPassword(a.id)}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Save password
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-4 py-6 text-sm text-neutral-500">
            No admins yet. Create one above so the tenant can log in.
          </p>
        )}
      </div>
    </div>
  );
}
