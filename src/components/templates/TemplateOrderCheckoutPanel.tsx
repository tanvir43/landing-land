"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { Loader2, Sparkles, X } from "lucide-react";

import { formatBdtPrice } from "@/lib/template-pricing";
import type { LandingTemplateProductPlan } from "@/lib/landing-templates/types";
import {
  DEFAULT_THEME_PAYMENT_SETTINGS,
  defaultThemePaymentMethod,
  listEnabledThemePaymentMethods,
  type ThemePaymentMethod,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";
import { ThemeManualPaymentCheckout } from "@/components/templates/ThemeManualPaymentCheckout";

type Step = "checkout" | "verify";

function normalizeBdMobile(raw: string): string {
  return raw.replace(/[\s\-()]/g, "");
}

function isValidBdMobile(raw: string): boolean {
  return /^01[3-9]\d{8}$/.test(normalizeBdMobile(raw));
}

export type TemplateOrderCheckoutPanelProps = {
  open: boolean;
  onClose: () => void;
  templateId: string;
  templateName: string;
  price: number | null;
  compareAtPrice: number | null;
  plan: LandingTemplateProductPlan | null;
  paymentSettings?: ThemePaymentSettings;
  /** Called after unlock so the preview editor can refresh feature gates. */
  onUnlocked?: (productPlan: LandingTemplateProductPlan | null) => void;
};

export function TemplateOrderCheckoutPanel({
  open,
  onClose,
  templateId,
  templateName,
  price,
  compareAtPrice,
  plan,
  paymentSettings = DEFAULT_THEME_PAYMENT_SETTINGS,
  onUnlocked,
}: TemplateOrderCheckoutPanelProps) {
  const { data: session, update: updateSession } = useSession();
  const [step, setStep] = useState<Step>("checkout");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<ThemePaymentMethod | null>(null);
  const [transactionId, setTransactionId] = useState("");

  const displayPrice = price ?? 0;
  const paymentRequired =
    displayPrice > 0 && listEnabledThemePaymentMethods(paymentSettings).length > 0;

  function validatePayment(): boolean {
    if (!paymentRequired) return true;
    if (!paymentMethod) {
      toast.error("পেমেন্ট মেথড বেছে নিন");
      return false;
    }
    if (!transactionId.trim()) {
      toast.error("ট্রানজেকশন আইডি দিন");
      return false;
    }
    if (transactionId.trim().length < 4) {
      toast.error("সঠিক ট্রানজেকশন আইডি দিন");
      return false;
    }
    return true;
  }

  function validateCheckoutFields(): boolean {
    if (!email.trim()) {
      toast.error("ইমেইল দিন");
      return false;
    }
    if (!name.trim()) {
      toast.error("স্টোর / ব্র্যান্ড নাম দিন");
      return false;
    }
    if (!mobile.trim()) {
      toast.error("মোবাইল নম্বর দিন");
      return false;
    }
    if (!isValidBdMobile(mobile)) {
      toast.error("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
      return false;
    }
    if (!password) {
      toast.error("পাসওয়ার্ড দিন");
      return false;
    }
    if (password.length < 8) {
      toast.error("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর");
      return false;
    }
    return validatePayment();
  }

  useEffect(() => {
    if (!open) return;
    setStep("checkout");
    setBusy(false);
    setPaymentMethod(defaultThemePaymentMethod(paymentSettings));
    setTransactionId("");
    setEmail("");
    setName("");
    setMobile("");
    setPassword("");
    setActivationCode("");
  }, [open, paymentSettings]);

  /** Drop an existing (different) admin session so purchase binds to the new tenant. */
  const switchAwayFromCurrentSession = useCallback(
    async (nextEmail: string) => {
      const current = session?.user?.email?.trim().toLowerCase() ?? "";
      if (!current || current === nextEmail) return;
      await signOut({ redirect: false });
      await updateSession();
    },
    [session?.user?.email, updateSession],
  );

  const completePurchase = useCallback(async () => {
    const phone = normalizeBdMobile(mobile);
    const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/purchase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        confirmed: true,
        productPlan: plan,
        phone,
        ...(paymentRequired
          ? { paymentMethod, transactionId: transactionId.trim() }
          : {}),
      }),
    });
    const data = (await res.json()) as {
      error?: string;
      productPlan?: LandingTemplateProductPlan | null;
    };
    if (res.status === 401) {
      throw new Error("লগইন প্রয়োজন");
    }
    if (!res.ok) throw new Error(data.error || "Purchase failed");
    onUnlocked?.(data.productPlan ?? plan ?? null);
    toast.success("থিম আনলক হয়েছে! Your Themes-এ নিয়ে যাওয়া হচ্ছে…");
    onClose();
    window.location.assign("/admin/your-themes");
  }, [
    templateId,
    plan,
    onUnlocked,
    paymentRequired,
    paymentMethod,
    transactionId,
    mobile,
    onClose,
  ]);

  async function signInAsBuyer(trimmedEmail: string) {
    await switchAwayFromCurrentSession(trimmedEmail);
    const signInRes = await signIn("credentials", {
      email: trimmedEmail,
      password,
      redirect: false,
    });
    if (signInRes?.error) {
      throw new Error("সাইন ইন ব্যর্থ — ইমেইল ও পাসওয়ার্ড চেক করুন");
    }
    await updateSession();
  }

  async function verifyAndPurchase() {
    const trimmedEmail = email.trim().toLowerCase();
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmedEmail, code: activationCode.trim() }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(data.error || "Verification failed");

    await signInAsBuyer(trimmedEmail);
    await completePurchase();
  }

  async function handleConfirmOrder() {
    if (busy) return;
    if (!validateCheckoutFields()) return;
    setBusy(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const phone = normalizeBdMobile(mobile);

      const checkRes = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const checkData = (await checkRes.json()) as { exists?: boolean; error?: string };
      if (!checkRes.ok) throw new Error(checkData.error || "Email check failed");

      if (checkData.exists) {
        // Returning buyer: sign in as that tenant, then unlock — never use another open session.
        await signInAsBuyer(trimmedEmail);
        await completePurchase();
        return;
      }

      // New registration: create pending signup + email activation code.
      await switchAwayFromCurrentSession(trimmedEmail);

      const regRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          name: name.trim(),
          storeName: name.trim(),
          phone,
        }),
      });
      const regData = (await regRes.json()) as { error?: string; devMode?: boolean };
      if (!regRes.ok) throw new Error(regData.error || "Sign up failed");

      setStep("verify");
      setActivationCode("");
      if (regData.devMode) {
        toast("SMTP নেই — সার্ভার কনসোলে activation code দেখুন", {
          icon: "📧",
          duration: 8000,
        });
      } else {
        toast.success("ইমেইলে activation code পাঠানো হয়েছে");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "কিছু ভুল হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify() {
    if (busy) return;
    if (!activationCode.trim()) {
      toast.error("অ্যাক্টিভেশন কোড দিন");
      return;
    }
    if (activationCode.trim().length !== 6) {
      toast.error("৬ অঙ্কের কোড দিন");
      return;
    }
    setBusy(true);
    try {
      await verifyAndPurchase();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "কিছু ভুল হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  const planLabel =
    plan === "premium"
      ? "প্রিমিয়াম"
      : plan === "standard"
        ? "স্ট্যান্ডার্ড"
        : plan === "regular"
          ? "রেগুলার"
          : null;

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
            <h2 className="text-lg font-bold text-neutral-900">
              {step === "verify" ? "ইমেইল যাচাই করুন" : templateName}
            </h2>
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
          {step === "verify" ? (
            <div className="mx-auto max-w-md space-y-5 py-2">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950">
                <p className="font-semibold">{name.trim() || "নতুন স্টোর"}</p>
                <p className="mt-1 text-emerald-900/80">
                  <strong>{email.trim().toLowerCase()}</strong> ঠিকানায় ৬ অঙ্কের activation code
                  পাঠানো হয়েছে। কোড দিয়ে যাচাই করলে নতুন টেন্যান্ট তৈরি হবে ও থিম আনলক হবে।
                </p>
              </div>

              {paymentRequired ? (
                <div className="rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm text-sky-950">
                  <p className="font-semibold">
                    {paymentMethod === "bkash" ? "bKash" : "Nagad"} — Trx:{" "}
                    <span className="font-mono">{transactionId || "—"}</span>
                  </p>
                  <p className="mt-1 text-sky-900/80">মোবাইল: {normalizeBdMobile(mobile)}</p>
                </div>
              ) : null}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Activation code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={activationCode}
                  onChange={(e) =>
                    setActivationCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-center font-mono text-2xl tracking-[0.35em] outline-none ring-emerald-500 focus:ring-2"
                  placeholder="000000"
                  autoFocus
                />
              </div>

              <button
                type="button"
                onClick={() => void handleVerify()}
                disabled={busy || activationCode.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-base font-bold text-white disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    যাচাই হচ্ছে…
                  </>
                ) : (
                  "Verify করে Your Themes-এ যান"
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
                    toast.success(
                      data.devMode ? "কনসোলে নতুন কোড দেখুন" : "নতুন কোড পাঠানো হয়েছে",
                    );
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

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep("checkout");
                  setActivationCode("");
                }}
                className="w-full text-sm font-medium text-neutral-500 hover:text-neutral-800"
              >
                ← ফর্মে ফিরে যান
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
                  নতুন ইমেইল দিয়ে সাইন আপ করলে নতুন স্টোর (টেন্যান্ট) তৈরি হবে। আগে ইমেইল
                  ভেরিফিকেশন সম্পন্ন করতে হবে, তারপর থিম Your Themes-এ যোগ হবে।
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
                  <li>• নতুন টেন্যান্ট + অ্যাডমিন অ্যাকাউন্ট</li>
                  <li>• ইমেইল activation code যাচাই</li>
                  <li>• Verify-এর পর Your Themes</li>
                </ul>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">
                    ইমেইল <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-neutral-900 outline-none ring-emerald-500 focus:ring-2"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">
                    স্টোর / ব্র্যান্ড নাম <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="organization"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none ring-emerald-500 focus:ring-2"
                    placeholder="স্টোর / ব্র্যান্ড নাম"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">
                    মোবাইল নম্বর <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    autoComplete="tel"
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/[^\d+\s\-]/g, "").slice(0, 14))
                    }
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none ring-emerald-500 focus:ring-2"
                    placeholder="01XXXXXXXXX"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">
                    পাসওয়ার্ড <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 outline-none ring-emerald-500 focus:ring-2"
                    placeholder="কমপক্ষে ৮ অক্ষর"
                  />
                </div>

                {paymentRequired ? (
                  <ThemeManualPaymentCheckout
                    settings={paymentSettings}
                    paymentMethod={paymentMethod}
                    onPaymentMethodChange={setPaymentMethod}
                    transactionId={transactionId}
                    onTransactionIdChange={setTransactionId}
                    confirmLabel={paymentSettings.confirmUnlockCta}
                    busy={busy}
                    onConfirm={() => void handleConfirmOrder()}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleConfirmOrder()}
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-105 disabled:opacity-60"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        প্রসেস হচ্ছে…
                      </>
                    ) : (
                      "সাইন আপ — কোড পাঠান"
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
