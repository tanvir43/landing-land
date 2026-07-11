"use client";

import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";

type OAuthProviders = { google: boolean; facebook: boolean };

export function AdminAuthSocialButtons({
  callbackUrl = "/admin",
  disabled,
}: {
  callbackUrl?: string;
  disabled?: boolean;
}) {
  const [providers, setProviders] = useState<OAuthProviders>({ google: false, facebook: false });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/oauth-providers")
      .then((r) => r.json())
      .then((data: OAuthProviders) => setProviders(data))
      .catch(() => undefined);
  }, []);

  if (!providers.google && !providers.facebook) return null;

  return (
    <div className="space-y-3">
      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden>
          <div className="w-full border-t border-neutral-200" />
        </div>
        <p className="relative mx-auto w-fit bg-white px-3 text-xs font-medium text-neutral-500">
          অথবা সোশ্যাল অ্যাকাউন্ট দিয়ে
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {providers.google ? (
          <button
            type="button"
            disabled={disabled || loading !== null}
            onClick={() => {
              setLoading("google");
              void signIn("google", { callbackUrl });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            <span className="text-base" aria-hidden>
              G
            </span>
            {loading === "google" ? "Redirecting…" : "Continue with Gmail"}
          </button>
        ) : null}
        {providers.facebook ? (
          <button
            type="button"
            disabled={disabled || loading !== null}
            onClick={() => {
              setLoading("facebook");
              void signIn("facebook", { callbackUrl });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-[#1877F2] px-3 py-2.5 text-sm font-semibold text-white transition hover:brightness-105 disabled:opacity-50"
          >
            <span className="text-base font-bold" aria-hidden>
              f
            </span>
            {loading === "facebook" ? "Redirecting…" : "Continue with Facebook"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
