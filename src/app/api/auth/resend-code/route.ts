import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ACTIVATION_CODE_TTL_MS,
  EMAIL_RE,
  generateActivationCode,
  normalizeEmail,
} from "@/lib/auth-signup";
import { sendActivationEmail } from "@/lib/send-email";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/resend-code
 * Body: { email }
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

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const pending = await prisma.pendingSignup.findUnique({ where: { email } });
  if (!pending) {
    return NextResponse.json(
      { error: "No pending signup found for this email. Please sign up again." },
      { status: 404 },
    );
  }

  const code = generateActivationCode();
  const expiresAt = new Date(Date.now() + ACTIVATION_CODE_TTL_MS);

  await prisma.pendingSignup.update({
    where: { email },
    data: { code, expiresAt },
  });

  try {
    const mail = await sendActivationEmail(email, code, pending.name);
    return NextResponse.json({
      email,
      expiresAt: expiresAt.toISOString(),
      devMode: mail.devMode,
    });
  } catch (e) {
    console.error("[auth/resend-code] sendActivationEmail failed", e);
    return NextResponse.json(
      {
        error:
          "We couldn't send the verification code. Please check your email address and try again.",
      },
      { status: 500 },
    );
  }
}
