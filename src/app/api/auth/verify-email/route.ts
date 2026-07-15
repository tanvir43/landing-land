import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EMAIL_RE, normalizeEmail } from "@/lib/auth-signup";
import { createTenantAdminAccount } from "@/lib/signup-account";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/verify-email
 * Body: { email, code }
 * Completes signup after activation code matches.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const email =
    typeof (body as { email?: unknown })?.email === "string"
      ? normalizeEmail((body as { email: string }).email)
      : "";
  const code =
    typeof (body as { code?: unknown })?.code === "string"
      ? (body as { code: string }).code.trim()
      : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Enter the 6-digit activation code" }, { status: 400 });
  }

  const pending = await prisma.pendingSignup.findUnique({ where: { email } });
  if (!pending) {
    return NextResponse.json({ error: "No pending signup for this email" }, { status: 404 });
  }
  if (pending.expiresAt < new Date()) {
    await prisma.pendingSignup.delete({ where: { email } }).catch(() => undefined);
    return NextResponse.json({ error: "Activation code expired. Sign up again." }, { status: 410 });
  }
  if (pending.code !== code) {
    return NextResponse.json({ error: "Invalid activation code" }, { status: 400 });
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    await prisma.pendingSignup.delete({ where: { email } }).catch(() => undefined);
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  try {
    const user = await createTenantAdminAccount({
      email: pending.email,
      name: pending.name,
      passwordHash: pending.passwordHash,
      passwordEnc: pending.passwordEnc,
      storeName: pending.storeName,
      phone: pending.phone?.trim() || null,
      emailVerifiedAt: new Date(),
    });
    await prisma.pendingSignup.delete({ where: { email } });
    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId,
      verified: true,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
