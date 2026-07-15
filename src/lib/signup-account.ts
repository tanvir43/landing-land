import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { encryptPassword, isVaultConfigured } from "@/lib/password-vault";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "store";
  const base = local
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "store"}-${suffix}`;
}

export type CreatedAdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string | null;
};

type CreateAccountInput = {
  email: string;
  name: string;
  passwordHash: string;
  passwordEnc?: string | null;
  storeName: string;
  /** Optional BD mobile stored on tenant.settings.contactPhone. */
  phone?: string | null;
  emailVerifiedAt: Date;
  oauthProvider?: string | null;
  oauthAccountId?: string | null;
};

export async function createTenantAdminAccount(
  input: CreateAccountInput,
): Promise<CreatedAdminUser> {
  let slug = slugFromEmail(input.email);
  const phone = input.phone?.trim() || "";
  for (let attempt = 0; attempt < 5; attempt++) {
    if (!SLUG_RE.test(slug)) slug = slugFromEmail(input.email);
    try {
      const result = await prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            slug,
            name: input.storeName,
            plan: "free",
            isActive: true,
            ...(phone
              ? {
                  settings: {
                    contactPhone: phone,
                  },
                }
              : {}),
          },
        });
        const user = await tx.adminUser.create({
          data: {
            email: input.email,
            name: input.name,
            password: input.passwordHash,
            passwordEnc: input.passwordEnc ?? null,
            role: "tenant_super_admin",
            tenantId: tenant.id,
            emailVerifiedAt: input.emailVerifiedAt,
            oauthProvider: input.oauthProvider ?? null,
            oauthAccountId: input.oauthAccountId ?? null,
          },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            tenantId: true,
          },
        });
        return user;
      });
      return result;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        slug = slugFromEmail(input.email);
        continue;
      }
      throw e;
    }
  }
  throw new Error("Could not create store");
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function encryptPasswordOptional(plain: string): Promise<string | null> {
  if (!isVaultConfigured()) return null;
  try {
    return encryptPassword(plain);
  } catch {
    return null;
  }
}

export async function randomOAuthPasswordHash(): Promise<string> {
  return bcrypt.hash(randomBytes(32).toString("hex"), 12);
}

export async function provisionOAuthAdminUser(input: {
  email: string;
  name: string;
  provider: string;
  providerAccountId: string;
}): Promise<CreatedAdminUser> {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.adminUser.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      tenantId: true,
      emailVerifiedAt: true,
      oauthProvider: true,
      oauthAccountId: true,
    },
  });

  if (existing) {
    if (!existing.emailVerifiedAt || !existing.oauthProvider) {
      await prisma.adminUser.update({
        where: { id: existing.id },
        data: {
          emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
          oauthProvider: existing.oauthProvider ?? input.provider,
          oauthAccountId: existing.oauthAccountId ?? input.providerAccountId,
        },
      });
    }
    return {
      id: existing.id,
      email: existing.email,
      name: existing.name,
      role: existing.role,
      tenantId: existing.tenantId,
    };
  }

  const passwordHash = await randomOAuthPasswordHash();
  return createTenantAdminAccount({
    email,
    name: input.name.trim() || email.split("@")[0] || "User",
    passwordHash,
    storeName: input.name.trim() || "My Store",
    emailVerifiedAt: new Date(),
    oauthProvider: input.provider,
    oauthAccountId: input.providerAccountId,
  });
}

export async function loadAdminUserForSession(email: string) {
  return prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      tenantId: true,
      emailVerifiedAt: true,
      password: true,
    },
  });
}
