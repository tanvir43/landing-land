import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ACTIVATION_CODE_TTL_MS,
  EMAIL_RE,
  generateActivationCode,
  normalizeEmail,
} from "@/lib/auth-signup";
import { sendActivationEmail } from "@/lib/send-email";
import {
  encryptPasswordOptional,
  hashPassword,
} from "@/lib/signup-account";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/register
 * Starts signup — stores pending record and emails a 6-digit activation code.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const src = body as {
    email?: unknown;
    password?: unknown;
    name?: unknown;
    storeName?: unknown;
  };

  const email = typeof src.email === "string" ? normalizeEmail(src.email) : "";
  const password = typeof src.password === "string" ? src.password : "";
  const name = typeof src.name === "string" ? src.name.trim() : "";
  const storeName =
    typeof src.storeName === "string" && src.storeName.trim()
      ? src.storeName.trim()
      : name || email.split("@")[0] || "My Store";

  if (!email || !password || !name) {
    return NextResponse.json(
      { error: "email, name and password are required" },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 },
    );
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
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
        code,
        expiresAt,
      },
      update: {
        name,
        passwordHash,
        passwordEnc,
        storeName,
        code,
        expiresAt,
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not start signup" }, { status: 500 });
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
    console.error(e);
    await prisma.pendingSignup.delete({ where: { email } }).catch(() => undefined);
    return NextResponse.json(
      { error: "Could not send activation email. Check SMTP settings." },
      { status: 500 },
    );
  }
}
