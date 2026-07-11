"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { AdminAuthSocialButtons } from "@/components/admin/AdminAuthSocialButtons";

function AdminLoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      toast.error("Invalid email or password — verify your email if you just signed up");
      return;
    }
    toast.success("Welcome back");
    router.push(callbackUrl);
    router.refresh();
  }

  const signupHref =
    callbackUrl !== "/admin"
      ? `/admin/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/admin/signup";

  return (
    <div className="w-full max-w-md rounded-2xl bg-white/95 p-8 shadow-2xl backdrop-blur">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
          Sniporder
        </p>
        <h1 className="mt-2 text-2xl font-bold text-neutral-900">Admin sign in</h1>
        <p className="mt-1 text-sm text-neutral-500">Marketing landing dashboard</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Email
          </label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none ring-emerald-500 focus:ring-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">
            Password
          </label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 outline-none ring-emerald-500 focus:ring-2"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <AdminAuthSocialButtons callbackUrl={callbackUrl} disabled={loading} />
      </form>
      <p className="mt-6 text-center text-sm text-neutral-600">
        New here?{" "}
        <Link href={signupHref} className="font-semibold text-emerald-700 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export function AdminLoginForm() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-2xl bg-white/95 p-8 text-center text-sm text-neutral-500 shadow-2xl">
          Loading…
        </div>
      }
    >
      <AdminLoginFormInner />
    </Suspense>
  );
}
