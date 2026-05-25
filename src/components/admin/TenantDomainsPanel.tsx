"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { CustomDomainSetupGuideline } from "@/components/admin/CustomDomainSetupGuideline";

export type TenantDomainStatus = "pending" | "active" | "failed" | "removed";

export type DnsInstructionRecord = {
  type: "CNAME";
  host: string;
  target: string;
  ttl: string;
};

export type TenantDomainRow = {
  id: string;
  tenantId: string;
  hostname: string;
  isPrimary: boolean;
  status: TenantDomainStatus;
  verificationMethod: string;
  verifiedAt: string | null;
  sslStatus: string;
  createdAt: string;
  updatedAt: string;
  dns: {
    hostname: string;
    cnameTarget: string;
    records: DnsInstructionRecord[];
    apexNote: string;
  };
  verificationToken: string | null;
};

const STATUS_LABEL: Record<TenantDomainStatus, string> = {
  pending: "Pending DNS",
  active: "Active",
  failed: "Verification failed",
  removed: "Removed",
};

function statusBadgeClass(status: TenantDomainStatus): string {
  switch (status) {
    case "active":
      return "bg-emerald-100 text-emerald-800";
    case "pending":
      return "bg-amber-100 text-amber-900";
    case "failed":
      return "bg-red-100 text-red-800";
    default:
      return "bg-neutral-100 text-neutral-600";
  }
}

async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy");
  }
}

function DnsInstructions({ domain }: { domain: TenantDomainRow }) {
  if (domain.status === "active") return null;

  return (
    <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">DNS setup</p>
      <p className="mt-2 text-sm text-neutral-600">
        Add this record at your domain registrar, then click{" "}
        <span className="font-medium">Verify DNS</span>. Propagation can take a few minutes.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs text-neutral-500">
            <tr>
              <th className="py-2 pr-3 font-medium">Type</th>
              <th className="py-2 pr-3 font-medium">Host</th>
              <th className="py-2 pr-3 font-medium">Target</th>
              <th className="py-2 font-medium">TTL</th>
            </tr>
          </thead>
          <tbody>
            {domain.dns.records.map((record) => (
              <tr key={`${record.type}-${record.host}`} className="border-b border-neutral-100">
                <td className="py-2 pr-3 font-mono text-xs">{record.type}</td>
                <td className="py-2 pr-3">
                  <button
                    type="button"
                    onClick={() => void copyText(record.host, "Host")}
                    className="font-mono text-xs text-emerald-800 hover:underline"
                    title="Copy host"
                  >
                    {record.host}
                  </button>
                </td>
                <td className="py-2 pr-3">
                  <button
                    type="button"
                    onClick={() => void copyText(record.target, "Target")}
                    className="font-mono text-xs text-emerald-800 hover:underline"
                    title="Copy target"
                  >
                    {record.target}
                  </button>
                </td>
                <td className="py-2 text-xs text-neutral-600">{record.ttl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-neutral-500">{domain.dns.apexNote}</p>
      <p className="mt-2 text-xs text-neutral-500">
        Add both <span className="font-mono">{domain.hostname}</span> and{" "}
        <span className="font-mono">www.{domain.hostname}</span> in your hosting provider (e.g.
        Vercel → Domains) so HTTPS certificates can be issued. See the setup guide above for the full
        checklist.
      </p>
    </div>
  );
}

function DomainCard({
  domain,
  tenantId,
  onUpdated,
}: {
  domain: TenantDomainRow;
  tenantId: string;
  onUpdated: () => Promise<void>;
}) {
  const [verifying, setVerifying] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [settingPrimary, setSettingPrimary] = useState(false);

  async function verify() {
    setVerifying(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domains/${domain.id}/verify`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        verification?: { message?: string; expectedTarget?: string };
      };
      if (!res.ok) {
        const detail = data.verification?.message || data.error;
        throw new Error(detail || "Verification failed");
      }
      toast.success(data.verification?.message || "Domain verified");
      await onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
      await onUpdated();
    } finally {
      setVerifying(false);
    }
  }

  async function disconnect() {
    if (
      !confirm(
        `Disconnect ${domain.hostname}? Visitors will no longer reach your storefront on this domain.`,
      )
    ) {
      return;
    }
    setDisconnecting(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domains/${domain.id}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Domain disconnected");
      await onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not disconnect");
    } finally {
      setDisconnecting(false);
    }
  }

  async function makePrimary() {
    setSettingPrimary(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domains/${domain.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setPrimary: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Primary domain updated");
      await onUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not set primary");
    } finally {
      setSettingPrimary(false);
    }
  }

  const storefrontUrl = domain.status === "active" ? `https://${domain.hostname}` : null;

  return (
    <li className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-mono text-sm font-semibold text-neutral-900">
              {domain.hostname}
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusBadgeClass(domain.status)}`}
            >
              {STATUS_LABEL[domain.status]}
            </span>
            {domain.isPrimary ? (
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-700">
                Primary
              </span>
            ) : null}
          </div>
          {storefrontUrl ? (
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-xs text-emerald-700 hover:underline"
            >
              {storefrontUrl}
            </a>
          ) : domain.status === "failed" ? (
            <p className="mt-1 text-xs text-red-700">
              DNS did not match <span className="font-mono">{domain.dns.cnameTarget}</span>.
              Fix the record below, then click Verify DNS again.
            </p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Storefront goes live after DNS verification.
            </p>
          )}
          {domain.verifiedAt ? (
            <p className="mt-1 text-xs text-neutral-400">
              Verified {new Date(domain.verifiedAt).toLocaleString()}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 sm:shrink-0 sm:justify-end">
          {domain.status !== "active" ? (
            <button
              type="button"
              onClick={() => void verify()}
              disabled={verifying}
              className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {verifying ? "Checking DNS…" : "Verify DNS"}
            </button>
          ) : null}
          {domain.status === "active" && !domain.isPrimary ? (
            <button
              type="button"
              onClick={() => void makePrimary()}
              disabled={settingPrimary}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
            >
              {settingPrimary ? "Saving…" : "Set primary"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void disconnect()}
            disabled={disconnecting}
            className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            {disconnecting ? "Removing…" : "Disconnect"}
          </button>
        </div>
      </div>

      <DnsInstructions domain={domain} />
    </li>
  );
}

export function TenantDomainsPanel({
  tenantId,
  tenantSlug,
  compact = false,
  cnameTarget: cnameTargetProp,
  guidelineVariant = "tenant",
}: {
  tenantId: string;
  tenantSlug?: string;
  compact?: boolean;
  /** DNS target shown in the setup guide (from server env). */
  cnameTarget?: string;
  guidelineVariant?: "tenant" | "super_admin";
}) {
  const router = useRouter();
  const [domains, setDomains] = useState<TenantDomainRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [hostname, setHostname] = useState("");
  const [connecting, setConnecting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domains`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as TenantDomainRow[];
      setDomains(data);
    } catch {
      toast.error("Could not load domains");
      setDomains([]);
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpdated = useCallback(async () => {
    await load();
    router.refresh();
  }, [load, router]);

  async function onConnect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = hostname.trim();
    if (!value) {
      toast.error("Enter a hostname");
      return;
    }

    setConnecting(true);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domains`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostname: value, makePrimary: (domains?.length ?? 0) === 0 }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Domain added — configure DNS below");
      setHostname("");
      await load();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not connect domain");
    } finally {
      setConnecting(false);
    }
  }

  const primaryActive = domains?.find((d) => d.isPrimary && d.status === "active");
  const cnameTarget =
    cnameTargetProp ?? domains?.[0]?.dns.cnameTarget ?? "shops.sniporder.com";

  return (
    <div
      className={
        compact
          ? "space-y-4"
          : "rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5"
      }
    >
      <div>
        <h3 className="text-sm font-semibold text-neutral-900">Custom domains</h3>
        <p className="mt-1 text-xs text-neutral-600">
          Connect your own domain for branded storefront URLs. Follow the setup guide, then connect
          and verify below.
          {tenantSlug ? (
            <>
              {" "}
              Your free subdomain{" "}
              <span className="font-mono">{tenantSlug}.sniporder.com</span> works without DNS.
            </>
          ) : null}
        </p>
      </div>

      <CustomDomainSetupGuideline
        cnameTarget={cnameTarget}
        tenantSlug={tenantSlug}
        variant={guidelineVariant}
        defaultOpen={compact}
      />

      <form
        onSubmit={onConnect}
        className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 sm:flex-row sm:items-end"
      >
        <label className="block min-w-0 flex-1 text-sm">
          <span className="text-neutral-700">Domain hostname</span>
          <input
            type="text"
            value={hostname}
            onChange={(e) => setHostname(e.target.value)}
            placeholder="example.com"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm"
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          disabled={connecting}
          className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
        >
          {connecting ? "Connecting…" : "Connect domain"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading domains…</p>
      ) : domains && domains.length > 0 ? (
        <ul className="space-y-3">
          {domains.map((domain) => (
            <DomainCard key={domain.id} domain={domain} tenantId={tenantId} onUpdated={handleUpdated} />
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white px-4 py-6 text-center text-sm text-neutral-500">
          No custom domains yet. Connect one above to get DNS instructions.
        </p>
      )}

      {primaryActive ? (
        <p className="text-xs text-neutral-500">
          Primary storefront domain:{" "}
          <span className="font-mono text-emerald-800">{primaryActive.hostname}</span>
        </p>
      ) : null}
    </div>
  );
}
