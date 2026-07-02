import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { ACTIVE_TENANT_COOKIE } from "@/lib/active-tenant";
import { authOptions } from "@/lib/auth-options";
import {
  getTemplateCatalogAdminTenantId,
  resolveTemplateCatalogLandingPage,
} from "@/lib/template-catalog-admin";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ templateId: string }> };

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 12,
};

/** Super-admin deep link from `/templates` → landing page editor for that template. */
export async function GET(request: Request, context: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("callbackUrl", request.url);
    return NextResponse.redirect(login);
  }
  if (session.user.role !== "super_admin") {
    return NextResponse.redirect(new URL("/templates", request.url));
  }

  const { templateId } = await context.params;
  const resolved = await resolveTemplateCatalogLandingPage(templateId);

  if (resolved) {
    const res = NextResponse.redirect(
      new URL(`/admin/landing-pages/${resolved.landingPageId}`, request.url),
    );
    res.cookies.set(ACTIVE_TENANT_COOKIE, resolved.tenantId, COOKIE_OPTS);
    return res;
  }

  const tenantId = await getTemplateCatalogAdminTenantId();
  const fallback = new URL(
    `/admin/landing-pages/new?template=${encodeURIComponent(templateId)}`,
    request.url,
  );
  const res = NextResponse.redirect(fallback);
  if (tenantId) res.cookies.set(ACTIVE_TENANT_COOKIE, tenantId, COOKIE_OPTS);
  return res;
}
