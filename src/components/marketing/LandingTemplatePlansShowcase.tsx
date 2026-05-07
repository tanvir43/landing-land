import Link from "next/link";

type PlanTone = "pink" | "featured" | "blue";

type PlanCard = {
  id: string;
  title: string;
  titleBn: string;
  templateCount: number;
  tone: PlanTone;
  featured?: boolean;
  crossedPrice: string;
  price: string;
  billing: string;
  ctaLabel: string;
  ctaHref: string;
};

const PLANS: PlanCard[] = [
  {
    id: "regular",
    title: "Regular",
    titleBn: "রেগুলার",
    templateCount: 3,
    tone: "pink",
    crossedPrice: "৳৯,৯৯৯",
    price: "৳৪,৯৯৯",
    billing: "/ মাস",
    ctaLabel: "শুরু করুন",
    ctaHref: "/admin/login",
  },
  {
    id: "standard",
    title: "Standard",
    titleBn: "স্ট্যান্ডার্ড",
    templateCount: 3,
    tone: "featured",
    featured: true,
    crossedPrice: "৳১৪,৯৯৯",
    price: "৳৭,৯৯৯",
    billing: "/ মাস",
    ctaLabel: "শুরু করুন",
    ctaHref: "/admin/login",
  },
  {
    id: "premium",
    title: "Premium",
    titleBn: "প্রিমিয়াম",
    templateCount: 4,
    tone: "blue",
    crossedPrice: "৳১৯,৯৯৯",
    price: "৳১২,৯৯৯",
    billing: "/ মাস",
    ctaLabel: "শুরু করুন",
    ctaHref: "/admin/login",
  },
];

function PlanCardView(props: { plan: PlanCard }) {
  const { plan } = props;
  const isFeatured = plan.featured;

  const shell =
    plan.tone === "pink"
      ? "bg-gradient-to-b from-pink-50/90 to-rose-50/80 text-rose-950"
      : plan.tone === "blue"
        ? "bg-gradient-to-b from-sky-50/90 to-blue-50/80 text-sky-950"
        : "bg-white text-slate-900";

  const accent =
    plan.tone === "pink"
      ? "text-rose-600"
      : plan.tone === "blue"
        ? "text-sky-600"
        : "bg-gradient-to-r from-indigo-600 to-fuchsia-500 bg-clip-text text-transparent";

  const buttonClass =
    plan.tone === "featured"
      ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/25 hover:brightness-105"
      : plan.tone === "pink"
        ? "bg-rose-600 text-white hover:bg-rose-700"
        : "bg-sky-600 text-white hover:bg-sky-700";

  const inner = (
    <div
      className={`relative flex h-full min-h-[28rem] flex-col overflow-hidden rounded-2xl p-6 pt-8 sm:p-8 ${shell} ${
        isFeatured
          ? "shadow-xl shadow-slate-900/10 ring-1 ring-slate-200/80 md:min-h-[30rem] md:scale-[1.03] md:py-10"
          : "min-h-[26rem] shadow-md shadow-slate-900/5 ring-1 ring-black/5"
      }`}
    >
      {isFeatured ? (
        <div
          className="pointer-events-none absolute left-0 top-0 flex h-36 w-9 items-center justify-center rounded-br-xl bg-gradient-to-b from-sky-500 to-fuchsia-500 shadow-md sm:h-40 sm:w-10"
          aria-hidden
        >
          <span
            className="text-[0.65rem] font-bold uppercase leading-tight tracking-[0.18em] text-white sm:text-[0.7rem]"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Highly recommended
          </span>
        </div>
      ) : null}

      <div className={isFeatured ? "pl-7 sm:pl-9" : ""}>
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          {plan.title}
        </p>
        <p className="mt-1 text-center text-sm text-slate-600">{plan.titleBn}</p>
        <div className="mx-auto mt-4 h-px w-12 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500 line-through">{plan.crossedPrice}</p>
          <div className="mt-1 flex flex-wrap items-baseline justify-center gap-1">
            <span className={`text-4xl font-bold tracking-tight sm:text-5xl ${accent}`}>{plan.price}</span>
            <span className="text-sm font-medium text-slate-500">{plan.billing}</span>
          </div>
        </div>

        <ul className="mt-8 flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-slate-700">
          <li className="rounded-full bg-white/60 px-4 py-2 text-sm font-medium ring-1 ring-black/5 backdrop-blur-sm">
            <span className={plan.tone === "featured" ? "font-semibold text-indigo-700" : ""}>
              {plan.templateCount}টি ল্যান্ডিং টেমপ্লেট
            </span>
            <span className="mt-0.5 block text-xs font-normal text-slate-500">
              {plan.templateCount} landing page templates
            </span>
          </li>
          <li className="text-xs text-slate-500">প্ল্যান অনুযায়ী টেমপ্লেট অ্যাক্সেস</li>
        </ul>

        <div className="mt-10">
          <Link
            href={plan.ctaHref}
            className={`flex w-full items-center justify-center rounded-full px-5 py-3.5 text-center text-sm font-semibold tracking-wide transition ${buttonClass}`}
          >
            {plan.ctaLabel}
          </Link>
        </div>
      </div>
    </div>
  );

  if (isFeatured) {
    return (
      <div className="h-full rounded-[1.15rem] bg-gradient-to-br from-sky-500 via-violet-500 to-fuchsia-500 p-[1.5px] shadow-lg shadow-indigo-500/20">
        {inner}
      </div>
    );
  }

  return <div className="h-full">{inner}</div>;
}

export function LandingTemplatePlansShowcase() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <header className="border-b border-slate-200/80 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-10 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">Landing templates</p>
          <h1 className="text-balance font-display text-3xl font-semibold text-slate-900 sm:text-4xl">
            দশটি টেমপ্লেট, তিনটি প্ল্যান
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
            মোট ১০টি ল্যান্ডিং পেজ টেমপ্লেট—রেগুলারে ৩টি, স্ট্যান্ডার্ডে ৩টি, প্রিমিয়ামে ৪টি। নিচে তিনটি প্ল্যান পাশাপাশি
            দেখুন এবং আপনার ব্র্যান্ডের জন্য যেটি মানায় সেটি বেছে নিন।
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3 lg:items-center lg:gap-6">
          {PLANS.map((plan) => (
            <div key={plan.id} className="flex h-full min-h-0">
              <PlanCardView plan={plan} />
            </div>
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-2xl text-center text-xs text-slate-500">
          দাম ও বিলিং শুধুই উদাহরণ—প্রোডাকশনে আপনার ব্যবসার মডেল অনুযায়ী আপডেট করুন। CTAs বর্তমানে অ্যাডমিন লগইনে নিয়ে যায়।
        </p>
      </main>
    </div>
  );
}
