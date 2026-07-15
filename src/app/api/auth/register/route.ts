import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ACTIVATION_CODE_TTL_MS,
  EMAIL_RE,
  generateActivationCode,
  normalizeEmail,
} from "@/lib/auth-signup";
import { normalizeBdMobilePhone } from "@/lib/checkout-form";
import { sendActivationEmail } from "@/lib/send-email";
import {
  encryptPasswordOptional,
  hashPassword,
} from "@/lib/signup-account";

export const dynamic = "force-dynamic";

function pendingSignupErrorMessage(error: unknown): string {
  if (error instanceof Prisma.PrismaClientValidationError) {
    return "Signup is temporarily unavailable. Please refresh the page and try again.";
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return "An account with this email already exists. Please sign in instead.";
    }
    if (error.code === "P2021" || error.code === "P2022") {
      return "Signup is temporarily unavailable. Please try again in a moment.";
    }
  }
  return "We couldn't save your signup details. Please try again.";
}

/**
 * POST /api/auth/register
 * Starts signup — stores pending record and emails a 6-digit activation code.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please refresh and try again." },
      { status: 400 },
    );
  }

  const src = body as {
    email?: unknown;
    password?: unknown;
    name?: unknown;
    storeName?: unknown;
    phone?: unknown;
  };

  const email = typeof src.email === "string" ? normalizeEmail(src.email) : "";
  const password = typeof src.password === "string" ? src.password : "";
  const name = typeof src.name === "string" ? src.name.trim() : "";
  const storeName = typeof src.storeName === "string" ? src.storeName.trim() : "";
  const phoneRaw = typeof src.phone === "string" ? src.phone : "";
  const phone = phoneRaw ? normalizeBdMobilePhone(phoneRaw) : null;

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!email) {
    return NextResponse.json({ error: "Please enter your email address." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!storeName) {
    return NextResponse.json(
      { error: "Please enter your store / brand name." },
      { status: 400 },
    );
  }
  if (!phoneRaw.trim()) {
    return NextResponse.json(
      { error: "Please enter your mobile number." },
      { status: 400 },
    );
  }
  if (!phone) {
    return NextResponse.json(
      { error: "Please enter a valid BD mobile number (01XXXXXXXXX)." },
      { status: 400 },
    );
  }
  if (!password) {
    return NextResponse.json({ error: "Please enter a password." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists. Please sign in instead." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  const passwordEnc = await encryptPasswordOptional(password);
  const code = generateActivationCode();
  const expiresAt = new Date(Date.now() + ACTIVATION_CODE_TTL_MS);

  try {
    await prisma.pendingSignup.upsert({
      where: { email },
      create: {
        email,
        name,
        passwordHash,
        passwordEnc,
        storeName,
        phone,
        code,
        expiresAt,
      },
      update: {
        name,
        passwordHash,
        passwordEnc,
        storeName,
        phone,
        code,
        expiresAt,
      },
    });
  } catch (e) {
    console.error("[auth/register] pendingSignup.upsert failed", e);
    return NextResponse.json({ error: pendingSignupErrorMessage(e) }, { status: 500 });
  }

  try {
    const mail = await sendActivationEmail(email, code, name);
    return NextResponse.json({
      pending: true,
      email,
      expiresAt: expiresAt.toISOString(),
      devMode: mail.devMode,
    });
  } catch (e) {
    console.error("[auth/register] sendActivationEmail failed", e);
    await prisma.pendingSignup.delete({ where: { email } }).catch(() => undefined);
    return NextResponse.json(
      {
        error:
          "We couldn't send the verification code to your email. Please check the address and try again.",
      },
      { status: 500 },
    );
  }
}
