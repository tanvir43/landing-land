"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";

import { AdminAuthSocialButtons } from "@/components/admin/AdminAuthSocialButtons";
import {
  isValidBdMobilePhone,
  normalizeBdMobilePhone,
} from "@/lib/checkout-form";

type Step = "form" | "verify";

export function AdminSignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [step, setStep] = useState<Step>("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [storeName, setStoreName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleStartSignup(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    if (!name.trim()) {
      toast.error("Your name is required");
      return;
    }
    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }
    if (!storeName.trim()) {
      toast.error("Store / brand name is required");
      return;
    }
    if (!phone.trim()) {
      toast.error("Mobile number is required");
      return;
    }
    if (!isValidBdMobilePhone(phone)) {
      toast.error("Enter a valid BD mobile number (01XXXXXXXXX)");
      return;
    }
    if (!password) {
      toast.error("Password is required");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          storeName: storeName.trim(),
          phone: normalizeBdMobilePhone(phone),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        devMode?: boolean;
        pending?: boolean;
      };
      if (!res.ok) throw new Error(data.error || "Sign up failed");
      setStep("verify");
      setCode("");
      if (data.devMode) {
        toast("SMTP not configured — check server console for activation code", {
          icon: "📧",
          duration: 8000,
        });
      } else {
        toast.success("Activation code sent to your email");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!code.trim()) {
      toast.error("Enter the activation code");
      return;
    }
    if (code.trim().length !== 6) {
      toast.error("Enter the 6-digit activation code");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Verification failed");

      const signInRes = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });
      if (signInRes?.error) throw new Error("Account created but sign-in failed");

      toast.success("Welcome to Sniporder!");
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = (await res.json()) as { error?: string; devMode?: boolean };
      if (!res.ok) throw new Error(data.error || "Could not resend code");
      if (data.devMode) {
        toast("Check server console for the new code", { icon: "📧" });
      } else {
        toast.success("New code sent");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not resend");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-white/95 p-8 shadow-2xl backdrop-blur">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
          Sniporder
        </p>
        <h1 className="mt-2 text-2xl font-bold text-neutral-900">
          {step === "form" ? "Create your account" : "Verify your email"}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          {step === "form"
            ? "Start selling with landing-page themes"
            : `Enter the 6-digit code sent to ${email}`}
        </p>
      </div>

      {step === "form" ? (
        <form onSubmit={(e) => void handleStartSignup(e)} className="space-y-4" noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Your name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none ring-emerald-500 focus:ring-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none ring-emerald-500 focus:ring-2"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Store / brand name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              autoComplete="organization"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="My Store"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none ring-emerald-500 focus:ring-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Mobile number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/[^\d+\s\-]/g, "").slice(0, 14))
              }
              placeholder="01XXXXXXXXX"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none ring-emerald-500 focus:ring-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 outline-none ring-emerald-500 focus:ring-2"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {busy ? "Sending code…" : "Sign up — send code"}
          </button>
          <AdminAuthSocialButtons callbackUrl={callbackUrl} disabled={busy} />
        </form>
      ) : (
        <form onSubmit={(e) => void handleVerify(e)} className="space-y-4" noValidate>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950">
            <p>
              We sent a 6-digit activation code to <strong>{email.trim().toLowerCase()}</strong>.
              Enter it below to verify your email and finish signup.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">
              Activation code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-center font-mono text-2xl tracking-[0.4em] outline-none ring-emerald-500 focus:ring-2"
              placeholder="000000"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {busy ? "Verifying…" : "Verify & continue"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleResend()}
            className="w-full text-sm font-medium text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
          >
            Resend code
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setStep("form");
              setCode("");
            }}
            className="w-full text-sm text-neutral-500 hover:text-neutral-700"
          >
            ← Change details
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link
          href={`/admin/login${callbackUrl !== "/admin" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-semibold text-emerald-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
