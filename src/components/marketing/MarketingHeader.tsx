import Link from "next/link";
import { BarChart3 } from "lucide-react";

export function MarketingHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="so-marketing-header">
      <div className="so-marketing-container flex items-center justify-between py-3.5">
        <Link href="/" className="so-marketing-logo group">
          <span className="so-marketing-logo-mark">
            <BarChart3 className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="text-xl font-bold tracking-tight text-neutral-900 transition-colors duration-200 ease-out group-hover:text-neutral-700">
            Sniporder
          </span>
        </Link>
        {children}
      </div>
    </header>
  );
}
