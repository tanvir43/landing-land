import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import { ImageHttpError } from "@/server/images/image-http-error";
import { uploadTenantImage } from "@/server/images/image-upload.service";
import { parseUploadContext } from "@/server/images/image-validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "NEXTAUTH_SECRET is not configured" }, { status: 500 });
  }

  const token = await getToken({ req: request, secret });
  const userId =
    (token && (typeof token.id === "string" ? token.id : null)) ??
    (token && typeof token.sub === "string" ? token.sub : null);
  if (!token || !userId) {
    return NextResponse.json(
      { error: "Unauthorized — আবার লগইন করে চেষ্টা করুন" },
      { status: 401 },
    );
  }

  const role = (token.role as string) ?? "tenant_admin";
  const tenantId = (token.tenantId as string | null | undefined) ?? null;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }

    const context = parseUploadContext(
      formData.get("context") != null
        ? String(formData.get("context"))
        : undefined,
    );
    const landingPageIdRaw = formData.get("landingPageId");
    const productIdRaw = formData.get("productId");
    const landingPageId =
      landingPageIdRaw != null && String(landingPageIdRaw).trim() !== ""
        ? String(landingPageIdRaw)
        : null;
    const productId =
      productIdRaw != null && String(productIdRaw).trim() !== ""
        ? String(productIdRaw)
        : null;
    const scopedTenantIdRaw = formData.get("scopedTenantId");
    const scopedTenantId =
      scopedTenantIdRaw != null && String(scopedTenantIdRaw).trim() !== ""
        ? String(scopedTenantIdRaw)
        : null;
    const kind = String(formData.get("kind") ?? "") === "video" ? "video" : "image";

    const buffer = Buffer.from(await file.arrayBuffer());

    const payload = await uploadTenantImage({
      buffer,
      file,
      auth: { userId, tenantId, role },
      form: { context, landingPageId, productId, scopedTenantId, kind },
    });

    return NextResponse.json(payload);
  } catch (e) {
    if (e instanceof ImageHttpError) {
      return NextResponse.json(
        { error: e.message, code: e.code },
        { status: e.status },
      );
    }
    console.error(e);
    const detail =
      process.env.NODE_ENV === "development" && e instanceof Error ? e.message : "";
    return NextResponse.json(
      {
        error: detail ? `Upload failed: ${detail}` : "Upload failed",
      },
      { status: 500 },
    );
  }
}
