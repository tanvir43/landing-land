"use client";

import type { ReactNode } from "react";

type GuidelineVariant = "tenant" | "super_admin";

type Props = {
  cnameTarget: string;
  tenantSlug?: string;
  variant?: GuidelineVariant;
  /** When true, the full guide starts expanded (tenant Settings). */
  defaultOpen?: boolean;
};

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-neutral-900">{title}</p>
        <div className="mt-1 space-y-2 text-sm text-neutral-600">{children}</div>
      </div>
    </li>
  );
}

export function CustomDomainSetupGuideline({
  cnameTarget,
  tenantSlug,
  variant = "tenant",
  defaultOpen = false,
}: Props) {
  const subdomainExample = tenantSlug
    ? `${tenantSlug}.sniporder.com`
    : "your-store.sniporder.com";

  return (
    <details
      open={defaultOpen}
      className="rounded-lg border border-neutral-200 bg-neutral-50/80"
    >
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-neutral-900 marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2">
          Custom domain setup guide
          <span className="text-xs font-normal text-neutral-500">Click to expand or collapse</span>
        </span>
      </summary>

      <div className="space-y-5 border-t border-neutral-200 px-4 pb-4 pt-3 text-sm text-neutral-600">
        <p>
          Use your own domain (e.g. <span className="font-mono">bechabikri.com</span>) for branded
          storefront links. The Sniporder <strong className="font-medium text-neutral-800">admin</strong>{" "}
          stays on the platform domain — only public landing pages and checkout use your custom domain.
        </p>

        <ol className="space-y-5">
          <Step n={1} title="Connect the domain in Sniporder">
            <p>
              Enter your <strong className="font-medium text-neutral-800">apex hostname only</strong>{" "}
              (e.g. <span className="font-mono">example.com</span>). Do not include{" "}
              <span className="font-mono">https://</span>, paths, or <span className="font-mono">www.</span>{" "}
              — Sniporder stores the canonical apex name.
            </p>
            <p>
              Click <span className="font-medium">Connect domain</span>. Per-domain DNS rows appear
              below after you connect.
            </p>
          </Step>

          <Step n={2} title="Configure DNS at your registrar (Namecheap, GoDaddy, etc.)">
            <p>
              Point traffic to Sniporder&apos;s storefront host:{" "}
              <button
                type="button"
                className="font-mono text-xs text-emerald-800 underline"
                onClick={(e) => {
                  e.preventDefault();
                  void navigator.clipboard.writeText(cnameTarget);
                }}
                title="Copy CNAME target"
              >
                {cnameTarget}
              </button>
            </p>
            <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white">
              <table className="w-full min-w-[280px] text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Record</th>
                    <th className="px-3 py-2 font-medium">Host / name</th>
                    <th className="px-3 py-2 font-medium">Value / target</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-neutral-800">
                  <tr className="border-b border-neutral-100">
                    <td className="px-3 py-2">CNAME or ALIAS</td>
                    <td className="px-3 py-2">@ (apex)</td>
                    <td className="px-3 py-2">{cnameTarget}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">CNAME</td>
                    <td className="px-3 py-2">www</td>
                    <td className="px-3 py-2">{cnameTarget}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="font-medium text-neutral-800">Apex (@):</strong> many registrars
                cannot use a plain CNAME on the root. Use{" "}
                <span className="font-medium">ALIAS</span>, <span className="font-medium">ANAME</span>, or{" "}
                <span className="font-medium">CNAME flattening</span> to{" "}
                <span className="font-mono">{cnameTarget}</span>, or use your host&apos;s recommended
                apex setup (e.g. Vercel A/CNAME records).
              </li>
              <li>
                <strong className="font-medium text-neutral-800">www:</strong> add a CNAME for{" "}
                <span className="font-mono">www</span> → <span className="font-mono">{cnameTarget}</span>.
                Sniporder redirects <span className="font-mono">www</span> to the apex automatically.
              </li>
              <li>
                <strong className="font-medium text-red-800">Do not</strong> add a registrar{" "}
                <span className="font-medium">URL Redirect</span> from apex to www (or the reverse).
                That causes a redirect loop with Sniporder and the browser shows &quot;This page
                isn&apos;t working&quot;.
              </li>
              <li>TTL: Automatic or 300 seconds is fine. DNS can take 5–30 minutes to propagate.</li>
            </ul>
          </Step>

          <Step n={3} title="Add the domain on your hosting platform (HTTPS)">
            <p>
              Sniporder runs on a shared app (e.g. Vercel). Your domain must be listed there so TLS
              certificates can be issued.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                In your deployment project (e.g. Vercel → <span className="font-medium">Domains</span>
                ), add <span className="font-mono">example.com</span> and{" "}
                <span className="font-mono">www.example.com</span>.
              </li>
              <li>
                Set <span className="font-mono">example.com</span> (apex) as the{" "}
                <span className="font-medium">primary</span> domain — avoid forcing apex → www at the
                host.
              </li>
              <li>Wait until the host shows the domain as valid / certificate issued.</li>
            </ul>
            {variant === "super_admin" ? (
              <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                <strong className="font-semibold">Platform ops:</strong> every new tenant apex must be
                added to the production Vercel (or Nginx) project. Missing host = no HTTPS or wrong
                redirect. If a tenant reports a redirect loop, check Vercel domain redirects and
                Namecheap URL Redirect records.
              </p>
            ) : null}
          </Step>

          <Step n={4} title="Verify in Sniporder">
            <p>
              After DNS and hosting are configured, click{" "}
              <span className="font-medium">Verify DNS</span> on the domain card. Status changes to{" "}
              <span className="font-medium">Active</span> when the hostname resolves to{" "}
              <span className="font-mono">{cnameTarget}</span>.
            </p>
            <p>
              If verification fails, wait a few minutes and try again. Fix the CNAME/ALIAS at the
              registrar until a DNS lookup tool shows your domain pointing at the target above.
            </p>
          </Step>

          <Step n={5} title="Publish and test your storefront">
            <p>Published landing pages are available at:</p>
            <ul className="list-disc space-y-1 pl-5 font-mono text-xs text-neutral-800">
              <li>https://your-domain.com/landing/your-page-slug</li>
              <li>https://your-domain.com/your-page-slug (short URL on custom domain only)</li>
            </ul>
            <p>
              Use <span className="font-medium">View live</span> in the landing page editor — it opens
              your primary custom domain when active.
            </p>
            <p>
              Without a custom domain, the free subdomain still works:{" "}
              <span className="font-mono">https://{subdomainExample}/landing/your-page-slug</span>
            </p>
            <p className="text-xs text-neutral-500">
              Do not share <span className="font-mono">{cnameTarget}</span> as your store URL — that host
              is shared infrastructure and will not show your tenant&apos;s pages alone.
            </p>
          </Step>
        </ol>

        <div className="rounded-md border border-neutral-200 bg-white p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Troubleshooting
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
            <li>
              <strong className="text-neutral-800">Redirect loop / page not working:</strong> remove
              apex↔www redirects at the registrar or Vercel; keep apex as canonical; let Sniporder
              handle www → apex.
            </li>
            <li>
              <strong className="text-neutral-800">404 on {cnameTarget}:</strong> expected — use your
              custom domain or subdomain, not the shared CNAME target.
            </li>
            <li>
              <strong className="text-neutral-800">Certificate / not secure:</strong> add the domain on
              Vercel (or your host) and wait for SSL provisioning after DNS is correct.
            </li>
            <li>
              <strong className="text-neutral-800">Wrong store content:</strong> confirm the domain is{" "}
              <span className="font-medium">Active</span> and set as <span className="font-medium">Primary</span>{" "}
              for the correct tenant.
            </li>
          </ul>
        </div>
      </div>
    </details>
  );
}
