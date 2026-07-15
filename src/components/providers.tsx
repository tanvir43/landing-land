"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { NavigationProgress } from "@/components/NavigationProgress";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      <NavigationProgress />
      {children}
      <Toaster position="top-center" />
    </SessionProvider>
  );
}
