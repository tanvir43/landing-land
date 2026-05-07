import Link from "next/link";
import { TemplatePlanCatalog } from "@/components/admin/TemplatePlanCatalog";

export const metadata = {
  title: "Landing templates by plan | Sniporder Admin",
};

export default function LandingTemplatesByPlanPage() {
  return (
    <div>
      <Link href="/admin/landing-pages" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Landing pages
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-neutral-900">Templates by plan</h1>
      <div className="mt-6">
        <TemplatePlanCatalog />
      </div>
    </div>
  );
}
