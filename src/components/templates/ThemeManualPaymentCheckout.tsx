"use client";

import { Loader2 } from "lucide-react";

import {
  defaultThemePaymentMethod,
  listEnabledThemePaymentMethods,
  themePaymentNumbers,
  type ThemePaymentMethod,
  type ThemePaymentSettings,
} from "@/lib/theme-payment-settings";

function BkashMark() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E2136E] text-[10px] font-extrabold leading-none text-white">
      bK
    </div>
  );
}

function NagadMark() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6921E] text-[10px] font-extrabold leading-none text-white">
      NG
    </div>
  );
}

type ThemeManualPaymentCheckoutProps = {
  settings: ThemePaymentSettings;
  paymentMethod: ThemePaymentMethod | null;
  onPaymentMethodChange: (method: ThemePaymentMethod) => void;
  transactionId: string;
  onTransactionIdChange: (value: string) => void;
  confirmLabel: string;
  busy: boolean;
  onConfirm: () => void;
  disabled?: boolean;
};

export function ThemeManualPaymentCheckout({
  settings,
  paymentMethod,
  onPaymentMethodChange,
  transactionId,
  onTransactionIdChange,
  confirmLabel,
  busy,
  onConfirm,
  disabled = false,
}: ThemeManualPaymentCheckoutProps) {
  const methods = listEnabledThemePaymentMethods(settings);
  const activeMethod = paymentMethod ?? defaultThemePaymentMethod(settings);
  const canConfirm =
    Boolean(activeMethod) &&
    transactionId.trim().length >= 4 &&
    !busy &&
    !disabled;

  if (methods.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        কোনো পেমেন্ট মেথড কনফিগার করা নেই। প্ল্যাটফর্ম অ্যাডমিনের সাথে যোগাযোগ করুন।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold text-neutral-900">{settings.paymentTitle}</h3>

      <div className="space-y-3">
        {methods.map((method) => {
          const selected = activeMethod === method;
          const instruction =
            method === "bkash" ? settings.bkashInstruction : settings.nagadInstruction;
          const numbers = themePaymentNumbers(settings, method);

          return (
            <button
              key={method}
              type="button"
              onClick={() => onPaymentMethodChange(method)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selected
                  ? "border-sky-500 bg-sky-50/40 ring-1 ring-sky-200"
                  : "border-neutral-200 bg-white hover:border-neutral-300"
              }`}
            >
              <div className="flex items-start gap-3">
                {method === "bkash" ? <BkashMark /> : <NagadMark />}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-base font-bold text-neutral-900">
                      {method === "bkash" ? "bKash" : "Nagad"}
                    </p>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? "border-sky-500" : "border-neutral-300"
                      }`}
                    >
                      {selected ? <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> : null}
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5 text-sm text-neutral-700">
                    {numbers.map((number) => (
                      <p key={number}>
                        Send Money:{" "}
                        <strong className="font-semibold text-neutral-900">{number}</strong>
                      </p>
                    ))}
                  </div>
                  <p className="mt-1 text-xs font-medium text-sky-700">{instruction}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeMethod ? (
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-neutral-800">
            Enter {activeMethod === "bkash" ? "bKash" : "Nagad"} Transaction ID{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={transactionId}
            onChange={(e) => onTransactionIdChange(e.target.value.toUpperCase())}
            placeholder="e.g. AX5S8D9F"
            className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 font-mono text-sm uppercase tracking-wide text-neutral-900 outline-none ring-sky-500 focus:ring-2"
            autoComplete="off"
            spellCheck={false}
          />
          <p className="mt-1.5 text-xs italic text-neutral-500">* {settings.transactionIdHint}</p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onConfirm}
        disabled={!canConfirm}
        className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-bold text-white transition disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500 enabled:bg-gradient-to-r enabled:from-sky-600 enabled:to-blue-600 enabled:shadow-lg enabled:shadow-sky-600/20 enabled:hover:brightness-105"
      >
        {busy ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Processing…
          </>
        ) : (
          confirmLabel
        )}
      </button>
    </div>
  );
}