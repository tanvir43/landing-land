import type { LandingBlock } from "@/lib/landing-blocks";
import { LandingMediaSlot } from "@/components/landing-builder/LandingMediaSlot";

function isPriceLine(line: string): boolean {
  return /[৳$€£]/.test(line) || /\d+\s*\/\s*\d+\s*(kg|g|গ্রাম|কেজি)/i.test(line);
}

function isBulletLine(line: string): boolean {
  const t = line.trim();
  return /^[•\-\*‧·]/.test(t);
}

function stripBulletPrefix(line: string): string {
  return line.replace(/^\s*[•\-\*‧·]\s*/, "").trim();
}

/**
 * Pricing / package cards: multiline body with optional price line and
 * bullet lines (same content model as feature-grid items).
 */
export function PackageGridBlock({
  block,
}: {
  block: Extract<LandingBlock, { type: "package-grid" }>;
}) {
  return (
    <section className="mx-auto min-w-0 max-w-6xl px-4 py-12 sm:py-14">
      {block.heading ? (
        <h2
          className={`break-words text-center font-bengali text-2xl font-bold tracking-tight text-[var(--lp-text)] sm:text-3xl ${block.subheading?.trim() ? "mb-2" : "mb-8"}`}
        >
          {block.heading}
        </h2>
      ) : null}
      {block.subheading?.trim() ? (
        <p className="mb-8 text-center text-sm text-[var(--lp-muted)]">{block.subheading.trim()}</p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2 lg:gap-6">
        {block.items.map((item, i) => {
          const rawLines = item.body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          const descLines = rawLines.filter((l) => !isBulletLine(l) && !isPriceLine(l));
          const priceLines = rawLines.filter(isPriceLine);
          const bullets = rawLines.filter(isBulletLine).map(stripBulletPrefix);
          return (
            <article
              key={i}
              className="flex flex-col rounded-2xl border border-[var(--lp-border)] bg-[var(--lp-surface)] p-5 shadow-sm sm:p-6"
            >
              <LandingMediaSlot
                slot="commerce.packageCard"
                src={item.imageUrl?.trim() || null}
                alt=""
                loading="lazy"
                className="w-full"
                objectFit={item.imageObjectFit}
                objectPosition={item.imageObjectPosition}
              />
              <h3 className="mt-4 break-words font-bengali text-lg font-semibold leading-snug text-[var(--lp-text)] sm:text-xl">
                {item.title}
              </h3>
              {descLines.map((line, j) => (
                <p key={`d-${j}`} className="mt-2 text-sm leading-relaxed text-[var(--lp-muted)]">
                  {line}
                </p>
              ))}
              {priceLines.map((line, j) => (
                <p
                  key={`p-${j}`}
                  className="mt-3 font-bengali text-xl font-bold tracking-tight text-[var(--lp-primary)] sm:text-2xl"
                >
                  {line}
                </p>
              ))}
              {bullets.length > 0 ? (
                <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-[var(--lp-muted)]">
                  {bullets.map((b, j) => (
                    <li key={j} className="flex gap-2">
                      <span className="mt-0.5 shrink-0 text-[var(--lp-primary)]">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
