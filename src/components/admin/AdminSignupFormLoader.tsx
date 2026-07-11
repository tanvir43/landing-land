"use client";

import { Suspense } from "react";
import { AdminSignupForm } from "@/components/admin/AdminSignupForm";

export function AdminSignupFormLoader() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-2xl bg-white/95 p-8 text-center text-sm text-neutral-500 shadow-2xl">
          Loading…
        </div>
      }
    >
      <AdminSignupForm />
    </Suspense>
  );
}
