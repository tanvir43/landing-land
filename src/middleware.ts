import { withAuth } from "next-auth/middleware";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  attachHostHeaders,
  hostKindFromRequest,
  maybeWwwToApexRedirect,
  redirectAdminToPlatformOrigin,
} from "@/lib/tenant/middleware-host";

function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export default withAuth(
  function middleware(req: NextRequest) {
    const wwwRedirect = maybeWwwToApexRedirect(req);
    if (wwwRedirect) return wwwRedirect;

    if (isAdminPath(req.nextUrl.pathname) && hostKindFromRequest(req) !== "platform") {
      const adminRedirect = redirectAdminToPlatformOrigin(req);
      if (adminRedirect) return adminRedirect;
      return new NextResponse(null, { status: 404 });
    }

    return attachHostHeaders(req);
  },
  {
    callbacks: {
      authorized({ token, req }) {
        if (!isAdminPath(req.nextUrl.pathname)) return true;
        if (req.nextUrl.pathname === "/admin/login") return true;
        if (req.nextUrl.pathname === "/admin/signup") return true;
        return !!token;
      },
    },
    pages: {
      signIn: "/admin/login",
    },
  },
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
