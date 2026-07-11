"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { CheckCircle2, Loader2, Sparkles, X } from "lucide-react";

import { formatBdtPrice } from "@/lib/template-pricing";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import { AdminAuthSocialButtons } from "@/components/admin/AdminAuthSocialButtons";

type Step = "checkout" | "signup" | "signin" | "verify" | "success";

export type TemplateOrderCheckoutPanelProps = {
  open: boolean;
  onClose: () => void;
  templateId: string;
  templateName: string;
  price: number | null;
  compareAtPrice: number | null;
  plan: LandingTemplateProductPlan | null;
};

export function TemplateOrderCheckoutPanel({
  open,
  onClose,
  templateId,
  templateName,
  price,
  compareAtPrice,
  plan,
}: TemplateOrderCheckoutPanelProps) {
  const { data: session, status: sessionStatus, update: updateSession } = useSession();
  const [step, setStep] = useState<Step>("checkout");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [owned, setOwned] = useState(false);

  const displayPrice = price ?? 0;
  const isAuthenticated = sessionStatus === "authenticated" && Boolean(session?.user);

  const checkOwnership = useCallback(async () => {
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/purchase`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { owned?: boolean };
      setOwned(data.owned === true);
      if (data.owned) setStep("success");
    } catch {
      /* ignore */
    }
  }, [templateId]);

  useEffect(() => {
    if (!open) return;
    setStep("checkout");
    setBusy(false);
    if (isAuthenticated) {
      void checkOwnership();
      if (session?.user?.email) setEmail(session.user.email);
    }
  }, [open, isAuthenticated, checkOwnership, session?.user?.email]);

  const completePurchase = useCallback(async () => {
    const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/purchase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ confirmed: true }),
    });
    const data = (await res.json()) as { error?: string };
    if (res.status === 401) {
      throw new Error("লগইন প্রয়োজন");
    }
    if (!res.ok) throw new Error(data.error || "Purchase failed");
    setOwned(true);
    setStep("success");
    toast.success("থিম আপনার অ্যাকাউন্টে যোগ হয়েছে!");
  }, [templateId]);

  const previewCallback =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : `/templates/${templateId}/preview`;

  async function verifyAndPurchase() {
    const trimmedEmail = email.trim().toLowerCase();
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmedEmail, code: activationCode.trim() }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(data.error || "Verification failed");

    const signInRes = await signIn("credentials", {
      email: trimmedEmail,
      password,
      redirect: false,
    });
    if (signInRes?.error) throw new Error("অ্যাকাউন্ট তৈরি হয়েছে কিন্তু সাইন ইন ব্যর্থ");
    await updateSession();
    await completePurchase();
  }

  async function handlePay() {
    if (busy) return;
    setBusy(true);
    try {
      if (isAuthenticated) {
        await completePurchase();
        return;
      }

      if (step === "verify") {
        if (activationCode.trim().length !== 6) {
          toast.error("৬ অঙ্কের কোড দিন");
          return;
        }
        await verifyAndPurchase();
        return;
      }

      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail) {
        toast.error("ইমেইল দিন");
        return;
      }

      const checkRes = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const checkData = (await checkRes.json()) as { exists?: boolean; error?: string };
      if (!checkRes.ok) throw new Error(checkData.error || "Email check failed");

      if (checkData.exists) {
        setStep("signin");
        if (!password) {
          toast("পাসওয়ার্ড দিয়ে সাইন ইন করুন", { icon: "🔐" });
          return;
        }
        const signInRes = await signIn("credentials", {
          email: trimmedEmail,
          password,
          redirect: false,
        });
        if (signInRes?.error) throw new Error("ভুল ইমেইল বা পাসওয়ার্ড");
        await updateSession();
        await completePurchase();
        return;
      }

      setStep("signup");
      if (!name.trim() || !password) {
        toast("নাম ও পাসওয়ার্ড দিয়ে সাইন আপ করুন", { icon: "✨" });
        return;
      }
      if (password.length < 8) {
        toast.error("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর");
        return;
      }

      const regRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          name: name.trim(),
          storeName: name.trim(),
        }),
      });
      const regData = (await regRes.json()) as { error?: string; devMode?: boolean };
      if (!regRes.ok) throw new Error(regData.error || "Sign up failed");

      setStep("verify");
      setActivationCode("");
      if (regData.devMode) {
        toast("SMTP নেই — সার্ভার কনসোলে activation code দেখুন", { icon: "📧", duration: 8000 });
      } else {
        toast.success("ইমেইলে activation code পাঠানো হয়েছে");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "কিছু ভুল হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  const planLabel =
    plan === "premium" ? "প্রিমিয়াম" : plan === "standard" ? "স্ট্যান্ডার্ড" : plan === "regular" ? "রেগুলার" : null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-neutral-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="থিম অর্ডার"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
              Sniporder
            </p>
            <h2 className="text-lg font-bold text-neutral-900">{templateName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {step === "success" || owned ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <CheckCircle2 className="h-14 w-14 text-emerald-600" />
              <h3 className="text-xl font-bold text-neutral-900">থিম আপনার!</h3>
              <p className="max-w-sm text-sm text-neutral-600">
                এখন থেকে এই থিমটি আপনার ড্যাশবোর্ডে পাওয়া যাবে। কাস্টমাইজ করতে প্রিভিউ খুলুন
                অথবা &quot;Your Themes&quot; থেকে যান।
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href={`/templates/${encodeURIComponent(templateId)}/preview`}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  onClick={onClose}
                >
                  কাস্টমাইজ করুন
                </Link>
                <Link
                  href="/admin/your-themes"
                  className="rounded-xl border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
                  onClick={onClose}
                >
                  Your Themes
                </Link>
              </div>
            </div>
          ) : step === "verify" ? (
            <div className="space-y-4 py-2">
              <p className="text-sm text-neutral-600">
                <strong>{email}</strong> ঠিকানায় পাঠানো ৬ অঙ্কের activation code দিন।
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={activationCode}
                onChange={(e) => setActivationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-center font-mono text-2xl tracking-[0.35em] outline-none ring-emerald-500 focus:ring-2"
                placeholder="000000"
              />
              <button
                type="button"
                onClick={() => void handlePay()}
                disabled={busy || activationCode.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-base font-bold text-white disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    যাচাই হচ্ছে…
                  </>
                ) : (
                  "Verify ও Pay"
                )}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const res = await fetch("/api/auth/resend-code", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: email.trim().toLowerCase() }),
                    });
                    const data = (await res.json()) as { error?: string; devMode?: boolean };
                    if (!res.ok) throw new Error(data.error || "Resend failed");
                    toast.success(data.devMode ? "কনসোলে নতুন কোড দেখুন" : "নতুন কোড পাঠানো হয়েছে");
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Resend failed");
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full text-sm font-medium text-emerald-700"
              >
                কোড আবার পাঠান
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-b from-emerald-50/90 to-white p-5">
                {planLabel ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    <Sparkles className="h-3 w-3" />
                    {planLabel}
                  </span>
                ) : null}
                <p className="mt-3 text-sm text-neutral-600">
                  এই থিমটি আপনার স্টোরের জন্য আনলক করুন। একবার কিনলে ড্যাশবোর্ড থেকে যেকোনো
                  সময় কাস্টমাইজ ও ব্যবহার করতে পারবেন।
                </p>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-neutral-900">
                    {displayPrice > 0 ? formatBdtPrice(displayPrice) : "ফ্রি"}
                  </span>
                  {displayPrice > 0 ? (
                    <span className="text-sm font-medium text-neutral-500">/মাস</span>
                  ) : null}
                </div>
                {compareAtPrice != null && compareAtPrice > displayPrice ? (
                  <p className="mt-1 text-sm text-neutral-400 line-through">
                    {formatBdtPrice(compareAtPrice)}
                  </p>
                ) : null}
                <ul className="mt-4 space-y-1.5 text-sm text-neutral-600">
                  <li>• লাইভ প্রিভিউ ও ইনলাইন এডিটর</li>
                  <li>• বাংলা ↔ English অনুবাদ</li>
                  <li>• ল্যান্ডিং পেজ হিসেবে সেভ</li>
                </ul>
              </div>

              <div className="space-y-3">
                {!isAuthenticated ? (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-neutral-700">
                        ইমেইল
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-neutral-900 outline-none ring-emerald-500 focus:ring-2"
                        placeholder="you@example.com"
                      />
                    </div>
                    {(step === "signup" || (!email && step === "checkout")) && (
                      <div>
                        <label className="mb-1 block text-sm font-medium text-neutral-700">
                          আপনার নাম
                        </label>
                        <input
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none ring-emerald-500 focus:ring-2"
                          placeholder="স্টোর / ব্র্যান্ড নাম"
                        />
                      </div>
                    )}
                    <div>
                      <label className="mb-1 block text-sm font-medium text-neutral-700">
                        {step === "signin" ? "পাসওয়ার্ড (সাইন ইন)" : "পাসওয়ার্ড"}
                      </label>
                      <input
                        type="password"
                        autoComplete={step === "signin" ? "current-password" : "new-password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none ring-emerald-500 focus:ring-2"
                        placeholder="কমপক্ষে ৮ অক্ষর"
                      />
                    </div>
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handlePay()}
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      প্রসেস হচ্ছে…
                    </>
                  ) : isAuthenticated ? (
                    "Pay — থিম আনলক করুন"
                  ) : step === "signin" ? (
                    "সাইন ইন ও Pay"
                  ) : step === "signup" ? (
                    "সাইন আপ — কোড পাঠান"
                  ) : (
                    "Pay"
                  )}
                </button>
                {!isAuthenticated ? (
                  <AdminAuthSocialButtons callbackUrl={previewCallback} disabled={busy} />
                ) : null}
                <p className="text-center text-xs text-neutral-500">
                  পেমেন্ট গেটওয়ে শীঘ্রই — এখন স্টাব চেকআউট; কনফার্ম করলেই থিম আনলক হবে।
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
