"use client";

import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";

type Props = {
  logoUrl: string;
  displayName: string;
  /** Header bar uses a compact rail; footer allows slightly larger mark. */
  variant: "header" | "footer";
  className?: string;
};

export function TenantLandingLogo({ logoUrl, displayName, variant, className = "" }: Props) {
  const wrapClass =
    variant === "header"
      ? "h-8 w-[min(160px,40vw)] max-w-[160px]"
      : "h-10 w-[min(200px,50vw)] max-w-[200px]";

  return (
    <div className={`flex items-center ${wrapClass} ${className}`.trim()}>
      <LandingMediaSlot
        slot="trust.logo"
        src={logoUrl}
        alt={displayName}
        loading={variant === "header" ? "eager" : "lazy"}
        className="h-full w-full opacity-95"
      />
    </div>
  );
}

export function TenantLandingLogoHeaderBar({
  logoUrl,
  displayName,
}: {
  logoUrl: string;
  displayName: string;
}) {
  return (
    <div
      className="border-b border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-2.5"
      data-tenant-landing-logo="header"
    >
      <div className="mx-auto flex min-w-0 max-w-6xl items-center justify-center sm:justify-start">
        <TenantLandingLogo logoUrl={logoUrl} displayName={displayName} variant="header" />
      </div>
    </div>
  );
}
