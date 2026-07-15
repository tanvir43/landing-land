import { CTAGroup } from "@/components/showcase/hero/CTAGroup";
import { TrustIndicators } from "@/components/showcase/hero/TrustIndicators";

import styles from "../ShowcaseHero.module.css";

export function HeroContent({ className = "" }: { className?: string }) {
  return (
    <div className={`max-w-xl ${styles.enter} ${className}`}>
      <p className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3.5 py-1 text-xs font-medium tracking-wide text-emerald-800 sm:text-[13px]">
        Meta Pixel • CAPI • Custom Domain • COD
      </p>

      <h1
        className={`mt-8 text-balance text-[2rem] leading-[1.14] tracking-tight sm:text-[2.5rem] lg:text-[2.65rem] xl:text-[2.85rem] ${styles.enterDelay1}`}
      >
        <span className={styles.heroHeadlineLead}>হাই-কনভার্টিং ল্যান্ডিং পেজ</span>
        <span className={`${styles.heroHeadlineAccent} text-[1.08em] sm:text-[1.06em]`}>
          তৈরি ও কাস্টমাইজ করুন সহজেই।
        </span>
      </h1>

      <p
        className={`${styles.heroDescription} mt-7 text-base leading-relaxed text-neutral-600 sm:mt-8 sm:text-[17px] sm:leading-7 ${styles.enterDelay1}`}
      >
        টেমপ্লেট বেছে নিন, আপনার অফার দিয়ে সাজান, আর Facebook থেকে আসা ভিজিটরকে অর্ডারে নিয়ে
        যান—Sniporder-এ কোডিং ছাড়াই।
      </p>

      <CTAGroup />
      <TrustIndicators />
    </div>
  );
}
