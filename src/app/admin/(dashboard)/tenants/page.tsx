import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { TenantsManager } from "@/components/admin/TenantsManager";
import { getStorefrontCnameTarget } from "@/server/tenant-domains";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tenants | Sniporder Platform",
};

type BrandingShape = { displayName?: string; accentColor?: string; logoUrl?: string };

function parseBranding(value: unknown): BrandingShape {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as BrandingShape;
  }
  return {};
}

export default async function TenantsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/admin/login");
  if (session.user.role !== "super_admin") redirect("/admin");

  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { adminUsers: true, products: true, landingPages: true, orders: true } } },
  });

  const rows = tenants.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    plan: t.plan,
    isActive: t.isActive,
    deletedAt: t.deletedAt?.toISOString() ?? null,
    customDomain: t.customDomain,
    branding: parseBranding(t.branding),
    counts: t._count,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-900">Tenants</h1>
      <p className="mt-1 max-w-3xl text-neutral-600">
        Manage every workspace on the platform. Visible to super admins only. When expanding a
        tenant, use the custom domain setup guide to configure DNS, Vercel/hosting, and verification
        for that tenant&apos;s storefront.
      </p>

      <TenantsManager tenants={rows} storefrontCnameTarget={getStorefrontCnameTarget()} />
    </div>
  );
}
